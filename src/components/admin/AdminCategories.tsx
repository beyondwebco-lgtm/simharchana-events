"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { localEventsStore, slugify } from "@/lib/eventsRepository";
import { deleteStoredImage, saveImageFile } from "@/lib/imageStore";
import { ResolvedImage } from "@/components/ResolvedImage";
import type { CategoryVisibility, EventCategory, EventItem } from "@/types/events";

interface AdminCategoriesProps {
  categories: EventCategory[];
  events: EventItem[];
  startCreateSignal: number;
}

export function AdminCategories({
  categories,
  events,
  startCreateSignal,
}: AdminCategoriesProps) {
  const [editing, setEditing] = useState<EventCategory | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [visibility, setVisibility] = useState<CategoryVisibility>("visible");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EventCategory | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugManuallyEdited(false);
    setDescription("");
    setCoverImage("");
    setDisplayOrder(categories.length + 1);
    setVisibility("visible");
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  useEffect(() => {
    if (startCreateSignal > 0) {
      openCreate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startCreateSignal]);

  const openEdit = (category: EventCategory) => {
    setEditing(category);
    setName(category.name);
    setSlug(category.slug);
    setSlugManuallyEdited(true);
    setDescription(category.description ?? "");
    setCoverImage(category.coverImage ?? "");
    setDisplayOrder(category.displayOrder);
    setVisibility(category.visibility);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(slugify(value));
    }
  };

  const handleCoverUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const ref = await saveImageFile(fileList[0]);
      setCoverImage(ref);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload cover image."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      if (editing) {
        localEventsStore.updateCategory(editing.id, {
          name,
          slug,
          description,
          coverImage,
          coverAlt: `${name.trim()} cover image`,
          displayOrder: Number(displayOrder) || 1,
          visibility,
        });
        setNotice(`Category "${name.trim()}" updated in this browser.`);
      } else {
        localEventsStore.createCategory({
          name,
          slug,
          description,
          coverImage,
          coverAlt: `${name.trim()} cover image`,
          displayOrder: Number(displayOrder) || categories.length + 1,
          visibility,
        });
        setNotice(`Category "${name.trim()}" created in this browser.`);
      }
      setIsFormOpen(false);
      setEditing(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save category."
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError("");
    setNotice("");
    try {
      localEventsStore.deleteCategory(deleteTarget.id);
      if (deleteTarget.coverImage) {
        await deleteStoredImage(deleteTarget.coverImage).catch(() => {});
      }
      setNotice(`Category "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete category."
      );
      setDeleteTarget(null);
    }
  };

  const inputClass =
    "w-full border border-hairline bg-ivory px-3.5 py-2.5 text-sm text-charcoal focus:border-antique-gold focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-3xl font-normal text-charcoal">
            Categories
          </h2>
          <p className="mt-1 text-sm font-light text-warm-grey">
            Organise how celebrations are grouped on the public Events page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 bg-antique-gold px-5 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark"
        >
          <Plus className="h-4 w-4" strokeWidth={1.6} />
          <span>Add Category</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 border border-red-800/30 bg-red-50 p-4 text-xs text-red-950"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <p>{error}</p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="border border-antique-gold/50 bg-cream px-4 py-3 text-xs text-charcoal"
        >
          {notice}
        </div>
      )}

      {/* Editor Modal/Drawer Panel */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="border border-antique-gold/50 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-6 flex items-center justify-between border-b border-hairline pb-4">
            <h3 className="font-serif text-2xl text-charcoal">
              {editing ? `Edit Category: ${editing.name}` : "New Category"}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="p-1.5 text-warm-grey hover:text-charcoal"
              aria-label="Close category form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cat-name"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Category Name *
              </label>
              <input
                id="cat-name"
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Engagements"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                URL Slug *
              </label>
              <input
                id="cat-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="engagements"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cat-order"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Display Order
              </label>
              <input
                id="cat-order"
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="cat-visibility"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Visibility
              </label>
              <select
                id="cat-visibility"
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as CategoryVisibility)
                }
                className={inputClass}
              >
                <option value="visible">Visible on public Events pages</option>
                <option value="hidden">Hidden from public Events pages</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="cat-desc"
              className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
            >
              Description (Optional)
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown on the category page..."
              className={inputClass}
            />
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
              Cover Image (Optional)
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {coverImage && (
                <div className="relative h-20 w-28 overflow-hidden border border-hairline bg-cream">
                  <ResolvedImage
                    src={coverImage}
                    alt="Category cover preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute right-1 top-1 bg-obsidian/80 p-1 text-soft-white"
                    aria-label="Remove cover image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 border border-hairline bg-cream px-4 py-2.5 text-xs font-medium text-charcoal hover:border-antique-gold">
                <Upload className="h-4 w-4 text-antique-gold-dark" />
                <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleCoverUpload(e.target.files)}
                  disabled={uploading}
                />
              </label>
              <span className="text-xs font-light text-warm-grey">
                JPG, PNG, or WebP · Max 5 MB · Stored locally in IndexedDB
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="submit"
              className="bg-charcoal px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold"
            >
              {editing ? "Save Changes" : "Create Category"}
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="border border-hairline px-6 py-3 text-[11px] font-medium tracking-[0.2em] text-warm-grey uppercase hover:border-charcoal hover:text-charcoal"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {categories.length === 0 ? (
        <div className="border border-hairline bg-white px-6 py-14 text-center">
          <p className="font-serif text-2xl text-charcoal">
            No categories yet
          </p>
          <p className="mt-2 text-sm font-light text-warm-grey">
            Create your first event category to start building your portfolio.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((cat) => {
            const assignedEvents = events.filter(
              (evt) => evt.categoryId === cat.id
            );
            return (
              <div
                key={cat.id}
                className="flex gap-4 border border-hairline bg-white p-4"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-hairline bg-cream">
                  <ResolvedImage
                    src={cat.coverImage}
                    alt={cat.coverAlt || cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-serif text-xl text-charcoal">
                        {cat.name}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] uppercase ${
                          cat.visibility === "visible"
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {cat.visibility === "visible" ? (
                          <Eye className="h-3 w-3" />
                        ) : (
                          <EyeOff className="h-3 w-3" />
                        )}
                        {cat.visibility}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-light text-warm-grey">
                      /{cat.slug} · Order #{cat.displayOrder} ·{" "}
                      {assignedEvents.length}{" "}
                      {assignedEvents.length === 1 ? "event" : "events"}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1 text-charcoal hover:text-antique-gold-dark"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="inline-flex items-center gap-1 text-red-700 hover:text-red-900"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                    {cat.visibility === "visible" && (
                      <Link
                        href={`/events/category?slug=${encodeURIComponent(
                          cat.slug
                        )}`}
                        className="ml-auto text-[11px] font-medium tracking-[0.14em] text-antique-gold-dark uppercase hover:underline"
                      >
                        View Public
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm category deletion"
        >
          <div className="w-full max-w-md border border-hairline bg-ivory p-6 shadow-2xl">
            <h3 className="font-serif text-2xl text-charcoal">
              Delete Category?
            </h3>
            <p className="mt-3 text-sm font-light leading-relaxed text-warm-grey">
              Are you sure you want to delete{" "}
              <strong className="font-medium text-charcoal">
                {deleteTarget.name}
              </strong>
              ? Categories that still have assigned events cannot be deleted
              until those events are moved or removed.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="border border-hairline px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="bg-red-800 px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] text-soft-white uppercase hover:bg-red-900"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
