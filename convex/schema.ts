import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export const photoObjectValidator = v.object({
  id: v.string(),
  storageId: v.id("_storage"),
  alt: v.string(),
  isIllustrative: v.optional(v.boolean()),
  mimeType: v.string(),
  width: v.optional(v.number()),
  height: v.optional(v.number()),
  sizeBytes: v.optional(v.number()),
});

export default defineSchema({
  ...authTables,

  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    coverStorageId: v.optional(v.id("_storage")),
    coverAlt: v.optional(v.string()),
    displayOrder: v.number(),
    visibility: v.union(v.literal("visible"), v.literal("hidden")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["displayOrder"]),

  events: defineTable({
    title: v.string(),
    slug: v.string(),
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_category", ["categoryId"])
    .index("by_status", ["status"]),
});
