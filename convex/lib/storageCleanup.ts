import type { Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";

/**
 * Deletes a Convex storage file only if it is no longer referenced by any
 * category cover, event cover, or event photo gallery entry.
 */
export async function deleteStorageIfUnused(
  ctx: MutationCtx,
  storageId: Id<"_storage"> | undefined
): Promise<void> {
  if (!storageId) return;

  const categories = await ctx.db.query("categories").collect();
  if (categories.some((cat) => cat.coverStorageId === storageId)) {
    return;
  }

  const events = await ctx.db.query("events").collect();
  const usedInEvents = events.some(
    (evt) =>
      evt.coverStorageId === storageId ||
      evt.photos.some(
        (photo: { storageId: Id<"_storage"> }) => photo.storageId === storageId
      )
  );
  if (usedInEvents) {
    return;
  }

  try {
    await ctx.storage.delete(storageId);
  } catch {
    // Ignore already-deleted blobs so mutations remain idempotent.
  }
}
