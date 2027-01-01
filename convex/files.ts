import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/authGuard";
import { deleteStorageIfUnused } from "./lib/storageCleanup";

/**
 * Generates a short-lived Convex file upload URL.
 * Strictly restricted to the authorised admin.
 */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * Safely cleans up an uploaded file when an upload fails or a user cancels
 * before attaching the file to a category or event.
 * Never deletes a file that is still referenced elsewhere.
 */
export const deleteUnusedFile = mutation({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await deleteStorageIfUnused(ctx, args.storageId);
    return { ok: true };
  },
});
