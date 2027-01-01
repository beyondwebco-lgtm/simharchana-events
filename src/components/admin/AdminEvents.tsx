"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import {
  MEDIA_CONFIG,
  convertPdfToWebpPages,
  detectFileKind,
  inspectPdfFile,
  processImageFile,
  revokePreviewUrls,
  uploadBlobToConvex,
  type ProcessedMediaItem,
} from "@/lib/mediaProcessor";

interface AdminCategoryOption {
  _id: Id<"categories">;
  name: string;
  visibility: "visible" | "hidden";
}

interface AdminEventPhoto {
  id: string;
  storageId: Id<"_storage">;
  url?: string | null;
  alt: string;
  isIllustrative?: boolean;
  mimeType: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
}

interface AdminEventRow {
  _id: Id<"events">;
  title: string;
  slug: string;
  categoryId: Id<"categories">;
  categoryName: string;
  categoryVisibility: "visible" | "hidden";
  date?: string;
  location?: string;
  description?: string;
  coverStorageId?: Id<"_storage">;
  coverUrl: string | null;
  coverAlt?: string;
  photos: AdminEventPhoto[];
  status: "draft" | "published";
  featured: boolean;
  isIllustrative?: boolean;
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

export function AdminEvents({
  startCreateSignal,
}: {
  startCreateSignal: number;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "draft" | "published">("all");

  const categories = useQuery(api.categories.listAllAdmin) as
    | AdminCategoryOption[]
    | undefined;
  const events = useQuery(api.events.listAllAdmin, {
    search: searchQuery || undefined,
    categoryId:
      filterCategory === "all"
        ? undefined
        : (filterCategory as Id<"categories">),
    status: filterStatus === "all" ? undefined : filterStatus,
  }) as AdminEventRow[] | undefined;

  const createEvent = useMutation(api.events.create);
  const updateEvent = useMutation(api.events.update);
  const removeEvent = useMutation(api.events.remove);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const deleteUnusedFile = useMutation(api.files.deleteUnusedFile);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEventRow | null>(null);
  const [previewEvent, setPreviewEvent] = useState<AdminEventRow | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [featured, setFeatured] = useState(false);
  const [isIllustrative, setIsIllustrative] = useState(false);
  const [photos, setPhotos] = useState<AdminEventPhoto[]>([]);
  const [coverStorageId, setCoverStorageId] = useState<Id<"_storage"> | null>(
    null
  );

  // Staged PDF preview before uploading
  const [pendingPdf, setPendingPdf] = useState<{
    file: File;
    pageCount: number;
  } | null>(null);
  const [processingLabel, setProcessingLabel] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminEventRow | null>(null);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setSlugEdited(false);
    setCategoryId(categories?.[0]?._id ?? "");
    setDate("");
    setLocation("");
    setDescription("");
    setStatus("draft");
    setFeatured(false);
    setIsIllustrative(false);
    setPhotos([]);
    setCoverStorageId(null);
    setPendingPdf(null);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  useEffect(() => {
    if (startCreateSignal > 0) openCreate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startCreateSignal]);

  const openEdit = (evt: AdminEventRow) => {
    setEditing(evt);
    setTitle(evt.title);
    setSlug(evt.slug);
    setSlugEdited(true);
    setCategoryId(evt.categoryId);
    setDate(evt.date ?? "");
    setLocation(evt.location ?? "");
    setDescription(evt.description ?? "");
    setStatus(evt.status);
    setFeatured(evt.featured);
    setIsIllustrative(Boolean(evt.isIllustrative));
    setPhotos(evt.photos);
    setCoverStorageId(evt.coverStorageId ?? null);
    setPendingPdf(null);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  const uploadProcessedItems = async (items: ProcessedMediaItem[]) => {
    const uploaded: AdminEventPhoto[] = [];
    const errors: string[] = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      setProcessingLabel(`Uploading ${i + 1} of ${items.length}...`);
      try {
        const uploadUrl = await generateUploadUrl({});
        const storageId = (await uploadBlobToConvex(
          uploadUrl,
          item.blob,
          item.mimeType
        )) as Id<"_storage">;

        uploaded.push({
          id: item.id,
          storageId,
          url: item.previewUrl,
          alt: item.sourcePage
            ? `${title.trim() || item.originalName} — Page ${item.sourcePage}`
            : title.trim() || item.originalName.replace(/\.[^/.]+$/, ""),
          mimeType: item.mimeType,
          width: item.width,
          height: item.height,
          sizeBytes: item.sizeBytes,
        });
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `Failed to upload "${item.filename}".`
        );
      }
    }

    if (uploaded.length > 0) {
      setPhotos((prev) => [...prev, ...uploaded]);
      if (!coverStorageId) {
        setCoverStorageId(uploaded[0].storageId);
      }
      setNotice(
        `Uploaded ${uploaded.length} optimised ${
          uploaded.length === 1 ? "image" : "images"
        } to Convex storage.`
      );
    }

    if (errors.length > 0) {
      setError(errors.join(" "));
    }
  };

  const handleFileSelection = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setNotice("");
    setUploading(true);

    const processedImages: ProcessedMediaItem[] = [];
    const errors: string[] = [];

    try {
      for (const file of Array.from(fileList)) {
        const kind = await detectFileKind(file);
        if (kind === "pdf") {
          try {
            const info = await inspectPdfFile(file);
            if (info.pageCount > MEDIA_CONFIG.maxPdfPages) {
              errors.push(
                `"${file.name}" has ${info.pageCount} pages (max ${MEDIA_CONFIG.maxPdfPages} per upload).`
              );
            } else {
              setPendingPdf({ file, pageCount: info.pageCount });
            }
          } catch (err) {
            errors.push(
              err instanceof Error ? err.message : `Could not inspect "${file.name}".`
            );
          }
          continue;
        }

        if (kind === "jpeg" || kind === "png" || kind === "webp") {
          setProcessingLabel(`Optimising ${file.name} to WebP...`);
          try {
            const item = await processImageFile(file);
            processedImages.push(item);
          } catch (err) {
            errors.push(
              err instanceof Error ? err.message : `Could not process "${file.name}".`
            );
          }
        } else {
          errors.push(
            `"${file.name}" is not supported. Upload JPG, JPEG, PNG, WebP, or PDF.`
          );
        }
      }

      if (processedImages.length > 0) {
        await uploadProcessedItems(processedImages);
      }

      if (errors.length > 0) {
        setError(errors.join(" "));
      }
    } finally {
      setProcessingLabel("");
      setUploading(false);
    }
  };

  const handleConvertAndUploadPdf = async () => {
    if (!pendingPdf) return;
    setError("");
    setNotice("");
    setUploading(true);
    let converted: ProcessedMediaItem[] = [];
    try {
      converted = await convertPdfToWebpPages(pendingPdf.file, (page, total) => {
        setProcessingLabel(`Converting PDF page ${page} of ${total} to WebP...`);
      });
      await uploadProcessedItems(converted);
      setPendingPdf(null);
    } catch (err) {
      revokePreviewUrls(converted);
      setError(
        err instanceof Error ? err.message : "PDF conversion failed."
      );
    } finally {
      setProcessingLabel("");
      setUploading(false);
    }
  };

  const removePhoto = async (photo: AdminEventPhoto) => {
    const next = photos.filter((p) => p.id !== photo.id);
    setPhotos(next);
    if (coverStorageId === photo.storageId) {
      setCoverStorageId(next[0]?.storageId ?? null);
    }
    const wasAlreadySaved = editing?.photos.some(
      (p) => p.storageId === photo.storageId
    );
    if (!wasAlreadySaved) {
      await deleteUnusedFile({ storageId: photo.storageId }).catch(() => {});
    }
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const copy = [...photos];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setPhotos(copy);
  };

  const updatePhotoAlt = (photoId: string, alt: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, alt } : p))
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);

    const payloadPhotos = photos.map((p) => ({
      id: p.id,
      storageId: p.storageId,
      alt: p.alt.trim() || title.trim() || "Event photo",
      isIllustrative: p.isIllustrative,
      mimeType: p.mimeType,
      width: p.width,
      height: p.height,
      sizeBytes: p.sizeBytes,
    }));

    try {
      if (editing) {
        await updateEvent({
          id: editing._id,
          title,
          slug,
          categoryId: categoryId as Id<"categories">,
          date: date || undefined,
          location: location || undefined,
          description: description || undefined,
          coverStorageId: coverStorageId ?? null,
          coverAlt: title.trim(),
          photos: payloadPhotos,
          status,
          featured,
          isIllustrative,
        });
        setNotice(`Event "${title.trim()}" updated.`);
      } else {
        await createEvent({
          title,
          slug,
          categoryId: categoryId as Id<"categories">,
          date: date || undefined,
          location: location || undefined,
          description: description || undefined,
          coverStorageId: coverStorageId ?? undefined,
          coverAlt: title.trim(),
          photos: payloadPhotos,
          status,
          featured,
          isIllustrative,
        });
        setNotice(`Event "${title.trim()}" created as ${status}.`);
      }
      setIsFormOpen(false);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setError("");
    setNotice("");
    try {
      await removeEvent({ id: deleteTarget._id });
      setNotice(`Event "${deleteTarget.title}" deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete event.");
    } finally {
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
            Events
          </h2>
          <p className="mt-1 text-sm font-light text-warm-grey">
            Upload JPG, PNG, WebP, or PDF files (automatically optimised to
            WebP) and publish events to the live website.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!categories || categories.length === 0}
          className="inline-flex items-center gap-2 bg-antique-gold px-5 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold-dark disabled:opacity-50"
        >
          <Plus className="h-4 w-4" strokeWidth={1.6} />
          <span>Add Event</span>
        </button>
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
              {editing ? `Edit Event: ${editing.title}` : "New Event"}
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
                Event Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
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
                Category *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select category</option>
                {(categories ?? []).map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                    {cat.visibility === "hidden" ? " (Hidden)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "draft" | "published")
                }
                className={inputClass}
              >
                <option value="draft">Draft (hidden from public)</option>
                <option value="published">Published (live on website)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                Event Date (Optional)
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                Event Location (Optional)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
              Short Description (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-antique-gold"
              />
              <span>Featured event</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={isIllustrative}
                onChange={(e) => setIsIllustrative(e.target.checked)}
                className="accent-antique-gold"
              />
              <span>Mark images as illustrative</span>
            </label>
          </div>

          {/* Photo & PDF upload area */}
          <div className="mt-7 border-t border-hairline pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                  Photos &amp; PDF Pages ({photos.length})
                </p>
                <p className="mt-1 text-xs font-light text-warm-grey">
                  Accepts JPG, JPEG, PNG, WebP (max 15 MB) &amp; PDF (max 25 MB,
                  up to {MEDIA_CONFIG.maxPdfPages} pages). Resized to{" "}
                  {MEDIA_CONFIG.maxLongEdgePx}px and converted to WebP (
                  {Math.round(MEDIA_CONFIG.webpQuality * 100)}%). Original PDFs
                  are not stored.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 border border-antique-gold bg-cream px-4 py-2.5 text-xs font-medium text-charcoal hover:bg-antique-gold hover:text-soft-white">
                <Upload className="h-4 w-4" />
                <span>{uploading ? processingLabel || "Working..." : "Upload Photos / PDF"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  multiple
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    handleFileSelection(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            {pendingPdf && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border border-antique-gold/60 bg-cream p-4 text-xs">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-antique-gold-dark" />
                  <p>
                    <strong>{pendingPdf.file.name}</strong> has{" "}
                    <strong>{pendingPdf.pageCount}</strong>{" "}
                    {pendingPdf.pageCount === 1 ? "page" : "pages"}. Convert each
                    page into a separate WebP gallery image?
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleConvertAndUploadPdf}
                    className="bg-charcoal px-4 py-2 text-[10.5px] font-medium tracking-[0.16em] text-soft-white uppercase hover:bg-antique-gold"
                  >
                    Convert &amp; Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingPdf(null)}
                    className="border border-hairline bg-ivory px-3 py-2 text-[10.5px] font-medium uppercase"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {photos.length > 0 && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo, idx) => {
                  const isCover = coverStorageId === photo.storageId;
                  return (
                    <div
                      key={photo.id}
                      className={`overflow-hidden border bg-ivory ${
                        isCover
                          ? "border-antique-gold ring-1 ring-antique-gold"
                          : "border-hairline"
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-cream">
                        {photo.url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={photo.url}
                            alt={photo.alt}
                            className="h-full w-full object-cover"
                          />
                        )}
                        {isCover && (
                          <span className="absolute left-2 top-2 bg-antique-gold px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] text-soft-white uppercase">
                            Cover
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 p-2.5">
                        <input
                          type="text"
                          value={photo.alt}
                          onChange={(e) => updatePhotoAlt(photo.id, e.target.value)}
                          placeholder="Alt text for accessibility"
                          aria-label="Image alt text"
                          className="w-full border border-hairline bg-white px-2.5 py-1.5 text-xs text-charcoal focus:border-antique-gold focus:outline-none"
                        />
                        <div className="flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={() => setCoverStorageId(photo.storageId)}
                            className={`inline-flex items-center gap-1 font-medium ${
                              isCover
                                ? "text-antique-gold-dark"
                                : "text-warm-grey hover:text-charcoal"
                            }`}
                          >
                            <Star
                              className="h-3.5 w-3.5"
                              fill={isCover ? "currentColor" : "none"}
                            />
                            {isCover ? "Cover" : "Set Cover"}
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => movePhoto(idx, -1)}
                              disabled={idx === 0}
                              className="border border-hairline p-1 disabled:opacity-30"
                              aria-label="Move earlier"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => movePhoto(idx, 1)}
                              disabled={idx === photos.length - 1}
                              className="border border-hairline p-1 disabled:opacity-30"
                              aria-label="Move later"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removePhoto(photo)}
                              className="border border-hairline p-1 text-red-700 hover:bg-red-50"
                              aria-label="Remove photo"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="bg-charcoal px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold disabled:opacity-50"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Save Event"}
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

      {/* Search & Filter */}
      <div className="grid gap-3 border border-hairline bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-grey" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events by title..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className={inputClass}
        >
          <option value="all">All categories</option>
          {(categories ?? []).map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as "all" | "draft" | "published")
          }
          className={inputClass}
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Events List */}
      {events === undefined ? (
        <p className="text-xs tracking-[0.18em] text-warm-grey uppercase">
          Loading events...
        </p>
      ) : events.length === 0 ? (
        <div className="border border-hairline bg-white px-6 py-14 text-center">
          <p className="font-serif text-2xl text-charcoal">No events found</p>
          <p className="mt-2 text-sm font-light text-warm-grey">
            Create an event or adjust your search filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((evt) => (
            <div
              key={evt._id}
              className="flex flex-col gap-4 border border-hairline bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden border border-hairline bg-cream sm:w-32">
                {evt.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={evt.coverUrl}
                    alt={evt.coverAlt || evt.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] tracking-[0.14em] text-warm-grey uppercase">
                    No Cover
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-serif text-xl text-charcoal">
                    {evt.title}
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] uppercase ${
                      evt.status === "published"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {evt.status}
                  </span>
                  {evt.featured && (
                    <span className="bg-antique-gold/20 px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] text-antique-gold-dark uppercase">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-light text-warm-grey">
                  {evt.categoryName} · {evt.photos.length} photos
                  {evt.date ? ` · ${evt.date}` : ""}
                  {evt.location ? ` · ${evt.location}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewEvent(evt)}
                  className="inline-flex items-center gap-1 text-warm-grey hover:text-charcoal"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(evt)}
                  className="inline-flex items-center gap-1 text-charcoal hover:text-antique-gold-dark"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(evt)}
                  className="inline-flex items-center gap-1 text-red-700 hover:text-red-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
                {evt.status === "published" &&
                  evt.categoryVisibility === "visible" && (
                    <Link
                      href={`/events/view?slug=${encodeURIComponent(evt.slug)}`}
                      className="text-[11px] font-medium tracking-[0.14em] text-antique-gold-dark uppercase hover:underline"
                    >
                      Live
                    </Link>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-hairline bg-ivory p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="editorial-label">
                  Preview ({previewEvent.status})
                </p>
                <h3 className="mt-1 font-serif text-3xl text-charcoal">
                  {previewEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewEvent(null)}
                className="p-2 text-warm-grey hover:text-charcoal"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {previewEvent.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewEvent.coverUrl}
                alt={previewEvent.coverAlt || previewEvent.title}
                className="mt-5 aspect-[16/9] w-full object-cover"
              />
            )}
            {previewEvent.description && (
              <p className="mt-4 text-sm font-light leading-relaxed text-warm-grey">
                {previewEvent.description}
              </p>
            )}
            {previewEvent.photos.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previewEvent.photos.map((p) => (
                  <div key={p.id} className="aspect-[4/3] overflow-hidden bg-cream">
                    {p.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.url}
                        alt={p.alt}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md border border-hairline bg-ivory p-6 shadow-2xl">
            <h3 className="font-serif text-2xl text-charcoal">Delete Event?</h3>
            <p className="mt-3 text-sm font-light leading-relaxed text-warm-grey">
              Permanently delete{" "}
              <strong className="font-medium text-charcoal">
                {deleteTarget.title}
              </strong>{" "}
              and clean up any images no longer used elsewhere?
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
