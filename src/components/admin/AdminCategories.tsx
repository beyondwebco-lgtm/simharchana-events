"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import {
  processImageFile,
  uploadBlobToConvex,
} from "@/lib/mediaProcessor";

interface AdminCategoryRow {
  _id: Id<"categories">;
  name: string;
  slug: string;
  description?: string;
  coverStorageId?: Id<"_storage">;
  coverUrl: string | null;
  coverAlt?: string;
  displayOrder: number;
  visibility: "visible" | "hidden";
  eventCount: number;
  publishedCount: number;
  draftCount: number;
}

function slugifyLocal(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function AdminCategories({
  startCreateSignal,
}: {
  startCreateSignal: number;
}) {
  const categories = useQuery(api.categories.listAllAdmin) as
    | AdminCategoryRow[]
    | undefined;
  const createCategory = useMutation(api.categories.create);
  const updateCategory = useMutation(api.categories.update);
  const removeCategory = useMutation(api.categories.remove);
  const seedStarter = useMutation(api.categories.seedStarterCategories);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const deleteUnusedFile = useMutation(api.files.deleteUnusedFile);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryRow | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [visibility, setVisibility] = useState<"visible" | "hidden">("visible");
  const [coverStorageId, setCoverStorageId] = useState<Id<"_storage"> | null>(
    null
  );
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverAlt, setCoverAlt] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryRow | null>(
    null
  );

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugEdited(false);
    setDescription("");
    setDisplayOrder((categories?.length ?? 0) + 1);
    setVisibility("visible");
    setCoverStorageId(null);
    setCoverPreviewUrl(null);
    setCoverAlt("");
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  useEffect(() => {
    if (startCreateSignal > 0) openCreate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startCreateSignal]);

  const openEdit = (cat: AdminCategoryRow) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugEdited(true);
    setDescription(cat.description ?? "");
    setDisplayOrder(cat.displayOrder);
    setVisibility(cat.visibility);
    setCoverStorageId(cat.coverStorageId ?? null);
    setCoverPreviewUrl(cat.coverUrl);
    setCoverAlt(cat.coverAlt ?? `${cat.name} cover image`);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  const handleCoverUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const processed = await processImageFile(files[0]);
      const uploadUrl = await generateUploadUrl({});
      const storageId = (await uploadBlobToConvex(
        uploadUrl,
        processed.blob,
        processed.mimeType
      )) as Id<"_storage">;

      setCoverStorageId(storageId);
      setCoverPreviewUrl(processed.previewUrl);
      if (processed.fallbackNotice) {
        setNotice(processed.fallbackNotice);
      } else {
        setNotice(
          `Cover image optimised to WebP (${processed.width}×${processed.height}, ${Math.round(
            processed.sizeBytes / 1024
          )} KB).`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload cover image."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveCover = async () => {
    const idToClean = coverStorageId;
    setCoverStorageId(null);
    setCoverPreviewUrl(null);
    if (idToClean && idToClean !== editing?.coverStorageId) {
      await deleteUnusedFile({ storageId: idToClean }).catch(() => {});
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      if (editing) {
        await updateCategory({
          id: editing._id,
          name,
          slug,
          description: description || undefined,
          coverStorageId: coverStorageId ?? null,
          coverAlt: coverAlt || `${name.trim()} cover image`,
          displayOrder: Number(displayOrder) || editing.displayOrder,
          visibility,
        });
        setNotice(`Category "${name.trim()}" updated.`);
      } else {
        await createCategory({
          name,
          slug,
          description: description || undefined,
          coverStorageId: coverStorageId ?? undefined,
          coverAlt: coverAlt || `${name.trim()} cover image`,
          displayOrder: Number(displayOrder) || 1,
          visibility,
        });
        setNotice(`Category "${name.trim()}" created.`);
      }
      setIsFormOpen(false);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setError("");
    setNotice("");
    try {
      await removeCategory({ id: deleteTarget._id });
      setNotice(`Category "${deleteTarget.name}" deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSeedStarters = async () => {
    setError("");
    setNotice("");
    try {
      const res = (await seedStarter({})) as { created: number };
      setNotice(`Added ${res.created} starter categories.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add starter categories.");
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
            Manage event categories shown on the live website.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {categories && categories.length < 12 && (
            <button
              type="button"
              onClick={handleSeedStarters}
              className="inline-flex items-center gap-2 border border-charcoal px-4 py-3 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Add 12 Event Categories</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 bg-antique-gold px-5 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold-dark"
          >
            <Plus className="h-4 w-4" strokeWidth={1.6} />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-red-800/30 bg-red-50 p-4 text-xs text-red-950"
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
              aria-label="Close form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugEdited) setSlug(slugifyLocal(e.target.value));
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugifyLocal(e.target.value));
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                Status
              </label>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as "visible" | "hidden")
                }
                className={inputClass}
              >
                <option value="visible">Visible on website</option>
                <option value="hidden">Hidden from website</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
              Cover Image (Auto-converted to WebP)
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {coverPreviewUrl && (
                <div className="relative h-20 w-28 overflow-hidden border border-hairline bg-cream">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPreviewUrl}
                    alt={coverAlt || "Category cover"}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveCover}
                    className="absolute right-1 top-1 bg-obsidian/80 p-1 text-soft-white"
                    aria-label="Remove cover image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 border border-hairline bg-cream px-4 py-2.5 text-xs font-medium text-charcoal hover:border-antique-gold">
                <Upload className="h-4 w-4 text-antique-gold-dark" />
                <span>{uploading ? "Optimising & uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleCoverUpload(e.target.files);
                    e.target.value = "";
                  }}
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="bg-charcoal px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold disabled:opacity-50"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="border border-hairline px-6 py-3 text-[11px] font-medium tracking-[0.2em] text-warm-grey uppercase"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {categories === undefined ? (
        <p className="text-xs tracking-[0.18em] text-warm-grey uppercase">
          Loading categories...
        </p>
      ) : categories.length === 0 ? (
        <div className="border border-hairline bg-white px-6 py-14 text-center">
          <p className="font-serif text-2xl text-charcoal">
            No categories yet
          </p>
          <p className="mt-2 text-sm font-light text-warm-grey">
            Create your first category or use &ldquo;Add Starter Categories&rdquo;
            above.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex gap-4 border border-hairline bg-white p-4"
            >
              <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-hairline bg-cream">
                {cat.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.coverUrl}
                    alt={cat.coverAlt || cat.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] tracking-[0.14em] text-warm-grey uppercase">
                    No Image
                  </div>
                )}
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
                  <p className="mt-1 text-xs font-light text-warm-grey">
                    /{cat.slug} · Order #{cat.displayOrder} · {cat.eventCount}{" "}
                    events ({cat.publishedCount} published)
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
                      href={`/events/category?slug=${encodeURIComponent(cat.slug)}`}
                      className="ml-auto text-[11px] font-medium tracking-[0.14em] text-antique-gold-dark uppercase hover:underline"
                    >
                      View Live
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-hairline bg-ivory p-6 shadow-2xl">
            <h3 className="font-serif text-2xl text-charcoal">
              Delete Category?
            </h3>
            <p className="mt-3 text-sm font-light leading-relaxed text-warm-grey">
              Delete{" "}
              <strong className="font-medium text-charcoal">
                {deleteTarget.name}
              </strong>
              ? If events are assigned to it, deletion will be blocked until
              those events are moved or deleted.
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
                onClick={handleConfirmDelete}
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
