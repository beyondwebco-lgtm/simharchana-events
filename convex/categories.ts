import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/authGuard";
import { slugify } from "./lib/slugify";
import { deleteStorageIfUnused } from "./lib/storageCleanup";

const STARTER_CATEGORIES = [
  {
    name: "Sangeet",
    slug: "sangeet",
    description:
      "Joyful evenings filled with live music, family performances, warm lighting, and tasteful stage styling.",
    displayOrder: 1,
  },
  {
    name: "Pre-Wedding Events",
    slug: "pre-wedding-events",
    description:
      "Intimate engagements and pre-wedding gatherings thoughtfully designed around your story and traditions.",
    displayOrder: 2,
  },
  {
    name: "Marriage Events",
    slug: "marriage-events",
    description:
      "Timeless wedding decor, ceremonial seating, mandap styling, and seamless coordination for your big day.",
    displayOrder: 3,
  },
  {
    name: "Haldi Functions",
    slug: "haldi-functions",
    description:
      "Sunlit marigold backdrops, fresh florals, and brass details crafted for vibrant, joyful Haldi rituals.",
    displayOrder: 4,
  },
  {
    name: "Birthday Celebrations",
    slug: "birthday-celebrations",
    description:
      "Refined themes, elegant floral and balloon styling, and warm ambiance for milestone and family birthdays.",
    displayOrder: 5,
  },
  {
    name: "Retirement Functions",
    slug: "retirement-functions",
    description:
      "Graceful, heartfelt gatherings honouring cherished careers with dignified stage decor and warm hospitality.",
    displayOrder: 6,
  },
  {
    name: "Sashti Poorthi Celebrations",
    slug: "sashti-poorthi-celebrations",
    description:
      "Serene traditional setups and sacred ritual staging celebrating sixty meaningful years together.",
    displayOrder: 7,
  },
  {
    name: "Half Saree Functions",
    slug: "half-saree-functions",
    description:
      "Elegant South Indian ceremonial backdrops, floral garlands, and welcoming decor for Langa Voni celebrations.",
    displayOrder: 8,
  },
  {
    name: "Dhoti Functions",
    slug: "dhoti-functions",
    description:
      "Classic marigold stage installations and traditional seating styled with warmth for Dhoti ceremonies.",
    displayOrder: 9,
  },
  {
    name: "Corporate Events",
    slug: "corporate-events",
    description:
      "Polished venue styling, stage design, and audio arrangements suited for launches, meetings, and galas.",
    displayOrder: 10,
  },
  {
    name: "Bachelor Parties",
    slug: "bachelor-parties",
    description:
      "Stylish evening setups, ambient lighting, and lively music curated for memorable nights with close friends.",
    displayOrder: 11,
  },
  {
    name: "Musical Events",
    slug: "musical-events",
    description:
      "Concert-ready staging, sound coordination, and lighting built for live singers, orchestras, and cultural shows.",
    displayOrder: 12,
  },
];

/**
 * PUBLIC: List only visible categories with counts of published events only.
 */
export const listVisible = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    const visible = categories
      .filter((c) => c.visibility === "visible")
      .sort((a, b) =>
        a.displayOrder !== b.displayOrder
          ? a.displayOrder - b.displayOrder
          : a.name.localeCompare(b.name)
      );

    const publishedEvents = await ctx.db
      .query("events")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();

    const results = [];
    for (const cat of visible) {
      const coverUrl = cat.coverStorageId
        ? await ctx.storage.getUrl(cat.coverStorageId)
        : null;
      const publishedEventCount = publishedEvents.filter(
        (evt) => evt.categoryId === cat._id
      ).length;
      results.push({
        _id: cat._id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        coverAlt: cat.coverAlt,
        coverUrl,
        displayOrder: cat.displayOrder,
        publishedEventCount,
      });
    }
    return results;
  },
});

/**
 * PUBLIC: Get a single visible category by slug. Returns null if hidden or missing.
 */
export const getVisibleBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const cat = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!cat || cat.visibility !== "visible") {
      return null;
    }

    const coverUrl = cat.coverStorageId
      ? await ctx.storage.getUrl(cat.coverStorageId)
      : null;

    return {
      _id: cat._id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      coverAlt: cat.coverAlt,
      coverUrl,
      displayOrder: cat.displayOrder,
    };
  },
});

/**
 * ADMIN: List all categories (including hidden) with total/published/draft counts.
 */
export const listAllAdmin = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const categories = (await ctx.db.query("categories").collect()).sort((a, b) =>
      a.displayOrder !== b.displayOrder
        ? a.displayOrder - b.displayOrder
        : a.name.localeCompare(b.name)
    );
    const allEvents = await ctx.db.query("events").collect();

    const results = [];
    for (const cat of categories) {
      const catEvents = allEvents.filter((evt) => evt.categoryId === cat._id);
      const coverUrl = cat.coverStorageId
        ? await ctx.storage.getUrl(cat.coverStorageId)
        : null;
      results.push({
        ...cat,
        coverUrl,
        eventCount: catEvents.length,
        publishedCount: catEvents.filter((e) => e.status === "published").length,
        draftCount: catEvents.filter((e) => e.status === "draft").length,
      });
    }
    return results;
  },
});

/**
 * ADMIN: Create a new category with backend validation & unique slug check.
 */
export const create = mutation({
  args: {
    name: v.string(),
    slug: v.optional(v.string()),
    description: v.optional(v.string()),
    coverStorageId: v.optional(v.id("_storage")),
    coverAlt: v.optional(v.string()),
    displayOrder: v.optional(v.number()),
    visibility: v.union(v.literal("visible"), v.literal("hidden")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const cleanName = args.name.trim();
    const cleanSlug = slugify(args.slug || cleanName);

    if (!cleanName) throw new Error("Category name is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");

    const existingSlug = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", cleanSlug))
      .first();
    if (existingSlug) {
      throw new Error(`Slug "${cleanSlug}" is already used by another category.`);
    }

    const count = (await ctx.db.query("categories").collect()).length;
    const now = Date.now();

    return await ctx.db.insert("categories", {
      name: cleanName,
      slug: cleanSlug,
      description: args.description?.trim() || undefined,
      coverStorageId: args.coverStorageId,
      coverAlt: args.coverAlt?.trim() || `${cleanName} cover image`,
      displayOrder:
        args.displayOrder !== undefined && Number.isFinite(args.displayOrder)
          ? args.displayOrder
          : count + 1,
      visibility: args.visibility,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * ADMIN: Update an existing category and clean up any replaced cover image if unused.
 */
export const update = mutation({
  args: {
    id: v.id("categories"),
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    coverStorageId: v.optional(v.union(v.id("_storage"), v.null())),
    coverAlt: v.optional(v.string()),
    displayOrder: v.number(),
    visibility: v.union(v.literal("visible"), v.literal("hidden")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Category not found.");

    const cleanName = args.name.trim();
    const cleanSlug = slugify(args.slug);
    if (!cleanName) throw new Error("Category name is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");

    const conflict = await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", cleanSlug))
      .first();
    if (conflict && conflict._id !== args.id) {
      throw new Error(`Slug "${cleanSlug}" is already used by another category.`);
    }

    const oldCoverId = existing.coverStorageId;
    const nextCoverId =
      args.coverStorageId === undefined
        ? existing.coverStorageId
        : args.coverStorageId === null
        ? undefined
        : args.coverStorageId;

    await ctx.db.patch(args.id, {
      name: cleanName,
      slug: cleanSlug,
      description: args.description?.trim() || undefined,
      coverStorageId: nextCoverId,
      coverAlt: args.coverAlt?.trim() || `${cleanName} cover image`,
      displayOrder: Number.isFinite(args.displayOrder)
        ? args.displayOrder
        : existing.displayOrder,
      visibility: args.visibility,
      updatedAt: Date.now(),
    });

    if (oldCoverId && oldCoverId !== nextCoverId) {
      await deleteStorageIfUnused(ctx, oldCoverId);
    }

    return args.id;
  },
});

/**
 * ADMIN: Delete a category only if no events are assigned to it.
 */
export const remove = mutation({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Category not found.");

    const assignedEvents = await ctx.db
      .query("events")
      .withIndex("by_category", (q) => q.eq("categoryId", args.id))
      .collect();

    if (assignedEvents.length > 0) {
      throw new Error(
        `Cannot delete "${existing.name}" while ${assignedEvents.length} event${
          assignedEvents.length === 1 ? " is" : "s are"
        } assigned to it. Move or delete those events first.`
      );
    }

    await ctx.db.delete(args.id);
    if (existing.coverStorageId) {
      await deleteStorageIfUnused(ctx, existing.coverStorageId);
    }

    return { ok: true };
  },
});

/**
 * ADMIN: Add any missing starter categories from the 12 Celebrations & Events list.
 * Never overwrites or deletes existing categories, and never creates fake events/images.
 */
export const seedStarterCategories = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("categories").collect();
    const existingSlugs = new Set(existing.map((c) => c.slug));

    let created = 0;
    const now = Date.now();
    for (const cat of STARTER_CATEGORIES) {
      if (existingSlugs.has(cat.slug)) continue;
      await ctx.db.insert("categories", {
        ...cat,
        visibility: "visible",
        createdAt: now,
        updatedAt: now,
      });
      created++;
    }

    return { created };
  },
});
