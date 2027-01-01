import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { photoObjectValidator } from "./schema";
import { requireAdmin } from "./lib/authGuard";
import { slugify } from "./lib/slugify";
import { deleteStorageIfUnused } from "./lib/storageCleanup";

/**
 * PUBLIC: List published events belonging to visible categories only.
 * Never returns draft events, hidden categories, or draft image URLs.
 */
export const listPublished = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    featuredOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const categories = await ctx.db.query("categories").collect();
    const visibleCategories = new Map(
      categories
        .filter((cat) => cat.visibility === "visible")
        .map((cat) => [cat._id, cat])
    );

    if (args.categoryId && !visibleCategories.has(args.categoryId)) {
      return [];
    }

    const events = args.categoryId
      ? await ctx.db
          .query("events")
          .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId!))
          .collect()
      : await ctx.db
          .query("events")
          .withIndex("by_status", (q) => q.eq("status", "published"))
          .collect();

    const filtered = events
      .filter(
        (evt) =>
          evt.status === "published" &&
          visibleCategories.has(evt.categoryId) &&
          (!args.featuredOnly || evt.featured)
      )
      .sort((a, b) => b.createdAt - a.createdAt);

    const results = [];
    for (const evt of filtered) {
      const cat = visibleCategories.get(evt.categoryId)!;
      const coverUrl = evt.coverStorageId
        ? await ctx.storage.getUrl(evt.coverStorageId)
        : null;
      results.push({
        _id: evt._id,
        title: evt.title,
        slug: evt.slug,
        categoryId: evt.categoryId,
        categoryName: cat.name,
        categorySlug: cat.slug,
        date: evt.date,
        location: evt.location,
        description: evt.description,
        coverUrl,
        coverAlt: evt.coverAlt || evt.title,
        featured: evt.featured,
        isIllustrative: evt.isIllustrative,
        photoCount: evt.photos.length,
        createdAt: evt.createdAt,
      });
    }
    return results;
  },
});

/**
 * PUBLIC: Get a single published event in a visible category by slug.
 * Returns null for drafts or events inside hidden categories.
 */
export const getPublishedBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const evt = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();

    if (!evt || evt.status !== "published") {
      return null;
    }

    const category = await ctx.db.get(evt.categoryId);
    if (!category || category.visibility !== "visible") {
      return null;
    }

    const coverUrl = evt.coverStorageId
      ? await ctx.storage.getUrl(evt.coverStorageId)
      : null;

    const photos = [];
    for (const photo of evt.photos) {
      const url = await ctx.storage.getUrl(photo.storageId);
      if (url) {
        photos.push({
          id: photo.id,
          url,
          alt: photo.alt,
          isIllustrative: photo.isIllustrative,
          width: photo.width,
          height: photo.height,
        });
      }
    }

    return {
      _id: evt._id,
      title: evt.title,
      slug: evt.slug,
      categoryName: category.name,
      categorySlug: category.slug,
      date: evt.date,
      location: evt.location,
      description: evt.description,
      coverUrl,
      coverAlt: evt.coverAlt || evt.title,
      photos,
      featured: evt.featured,
      isIllustrative: evt.isIllustrative,
    };
  },
});

/**
 * ADMIN: Dashboard summary statistics and recent events.
 */
export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const categories = await ctx.db.query("categories").collect();
    const events = await ctx.db.query("events").collect();
    const catMap = new Map(categories.map((c) => [c._id, c]));

    const publishedEvents = events.filter((e) => e.status === "published").length;
    const draftEvents = events.filter((e) => e.status === "draft").length;

    const sortedRecent = [...events]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 5);

    const recentEvents = [];
    for (const evt of sortedRecent) {
      const coverUrl = evt.coverStorageId
        ? await ctx.storage.getUrl(evt.coverStorageId)
        : null;
      recentEvents.push({
        _id: evt._id,
        title: evt.title,
        slug: evt.slug,
        status: evt.status,
        categoryName: catMap.get(evt.categoryId)?.name ?? "Uncategorised",
        coverUrl,
        updatedAt: evt.updatedAt,
      });
    }

    return {
      totalCategories: categories.length,
      totalEvents: events.length,
      publishedEvents,
      draftEvents,
      recentEvents,
    };
  },
});

/**
 * ADMIN: List all events (drafts + published) with optional filters.
 */
export const listAllAdmin = query({
  args: {
    search: v.optional(v.string()),
    categoryId: v.optional(v.id("categories")),
    status: v.optional(v.union(v.literal("draft"), v.literal("published"))),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const categories = await ctx.db.query("categories").collect();
    const catMap = new Map(categories.map((c) => [c._id, c]));

    const allEvents = await ctx.db.query("events").collect();
    const q = args.search?.trim().toLowerCase() ?? "";

    const filtered = allEvents
      .filter((evt) => {
        if (args.categoryId && evt.categoryId !== args.categoryId) return false;
        if (args.status && evt.status !== args.status) return false;
        if (q && !evt.title.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);

    const results = [];
    for (const evt of filtered) {
      const cat = catMap.get(evt.categoryId);
      const coverUrl = evt.coverStorageId
        ? await ctx.storage.getUrl(evt.coverStorageId)
        : null;

      const resolvedPhotos = [];
      for (const photo of evt.photos) {
        const url = await ctx.storage.getUrl(photo.storageId);
        resolvedPhotos.push({ ...photo, url });
      }

      results.push({
        ...evt,
        categoryName: cat?.name ?? "Uncategorised",
        categoryVisibility: cat?.visibility ?? "hidden",
        coverUrl,
        photos: resolvedPhotos,
      });
    }
    return results;
  },
});

/**
 * ADMIN: Create an event (draft or published). Cover image is required before publishing.
 */
export const create = mutation({
  args: {
    title: v.string(),
    slug: v.optional(v.string()),
    categoryId: v.id("categories"),
    date: v.optional(v.string()),
    location: v.optional(v.string()),
    description: v.optional(v.string()),
    coverStorageId: v.optional(v.id("_storage")),
    coverAlt: v.optional(v.string()),
    photos: v.array(photoObjectValidator),
    status: v.union(v.literal("draft"), v.literal("published")),
    featured: v.boolean(),
    isIllustrative: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const cleanTitle = args.title.trim();
    const cleanSlug = slugify(args.slug || cleanTitle);
    if (!cleanTitle) throw new Error("Event title is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");

    const category = await ctx.db.get(args.categoryId);
    if (!category) throw new Error("Selected category does not exist.");

    const conflict = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", cleanSlug))
      .first();
    if (conflict) {
      throw new Error(`Slug "${cleanSlug}" is already used by another event.`);
    }

    if (args.status === "published" && !args.coverStorageId) {
      throw new Error("A cover image is required before publishing an event.");
    }

    const now = Date.now();
    return await ctx.db.insert("events", {
      title: cleanTitle,
      slug: cleanSlug,
      categoryId: args.categoryId,
      date: args.date?.trim() || undefined,
      location: args.location?.trim() || undefined,
      description: args.description?.trim() || undefined,
      coverStorageId: args.coverStorageId,
      coverAlt: args.coverAlt?.trim() || cleanTitle,
      photos: args.photos,
      status: args.status,
      featured: args.featured,
      isIllustrative: args.isIllustrative,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * ADMIN: Update an event and safely delete removed storage files if unused elsewhere.
 */
export const update = mutation({
  args: {
    id: v.id("events"),
    title: v.string(),
    slug: v.string(),
    categoryId: v.id("categories"),
    date: v.optional(v.string()),
    location: v.optional(v.string()),
    description: v.optional(v.string()),
    coverStorageId: v.optional(v.union(v.id("_storage"), v.null())),
    coverAlt: v.optional(v.string()),
    photos: v.array(photoObjectValidator),
    status: v.union(v.literal("draft"), v.literal("published")),
    featured: v.boolean(),
    isIllustrative: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Event not found.");

    const cleanTitle = args.title.trim();
    const cleanSlug = slugify(args.slug);
    if (!cleanTitle) throw new Error("Event title is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");

    const category = await ctx.db.get(args.categoryId);
    if (!category) throw new Error("Selected category does not exist.");

    const conflict = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", cleanSlug))
      .first();
    if (conflict && conflict._id !== args.id) {
      throw new Error(`Slug "${cleanSlug}" is already used by another event.`);
    }

    const nextCoverId =
      args.coverStorageId === undefined
        ? existing.coverStorageId
        : args.coverStorageId === null
        ? undefined
        : args.coverStorageId;

    if (args.status === "published" && !nextCoverId) {
      throw new Error("A cover image is required before publishing an event.");
    }

    const previousIds = new Set<Id<"_storage">>();
    if (existing.coverStorageId) previousIds.add(existing.coverStorageId);
    for (const p of existing.photos) previousIds.add(p.storageId);

    const nextIds = new Set<Id<"_storage">>();
    if (nextCoverId) nextIds.add(nextCoverId);
    for (const p of args.photos) nextIds.add(p.storageId);

    await ctx.db.patch(args.id, {
      title: cleanTitle,
      slug: cleanSlug,
      categoryId: args.categoryId,
      date: args.date?.trim() || undefined,
      location: args.location?.trim() || undefined,
      description: args.description?.trim() || undefined,
      coverStorageId: nextCoverId,
      coverAlt: args.coverAlt?.trim() || cleanTitle,
      photos: args.photos,
      status: args.status,
      featured: args.featured,
      isIllustrative: args.isIllustrative,
      updatedAt: Date.now(),
    });

    for (const oldId of previousIds) {
      if (!nextIds.has(oldId)) {
        await deleteStorageIfUnused(ctx, oldId);
      }
    }

    return args.id;
  },
});

/**
 * ADMIN: Delete an event and clean up any orphaned storage files.
 */
export const remove = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Event not found.");

    const candidateIds = new Set<Id<"_storage">>();
    if (existing.coverStorageId) candidateIds.add(existing.coverStorageId);
    for (const photo of existing.photos) candidateIds.add(photo.storageId);

    await ctx.db.delete(args.id);

    for (const storageId of candidateIds) {
      await deleteStorageIfUnused(ctx, storageId);
    }

    return { ok: true };
  },
});
