"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { localEventsStore, slugify } from "@/lib/eventsRepository";
import { deleteStoredImage, saveImageFile } from "@/lib/imageStore";
import { ResolvedImage } from "@/components/ResolvedImage";
import type {
  EventCategory,
  EventItem,
  EventPhoto,
  EventStatus,
} from "@/types/events";

interface AdminEventsProps {
  categories: EventCategory[];
  events: EventItem[];
  startCreateSignal: number;
}

export function AdminEvents({
  categories,
  events,
  startCreateSignal,
}: AdminEventsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState<"all" | EventStatus>("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<EventItem | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  const [coverImage, setCoverImage] = useState("");
  const [status, setStatus] = useState<EventStatus>("draft");
  const [featured, setFeatured] = useState(false);
  const [isIllustrative, setIsIllustrative] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      if (filterCategory !== "all" && evt.categoryId !== filterCategory) {
        return false;
      }
      if (filterStatus !== "all" && evt.status !== filterStatus) {
        return false;
      }
      if (q && !evt.title.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [events, searchQuery, filterCategory, filterStatus]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setSlugManuallyEdited(false);
    setCategoryId(categories[0]?.id ?? "");
    setDate("");
    setLocation("");
    setDescription("");
    setPhotos([]);
    setCoverImage("");
    setStatus("draft");
    setFeatured(false);
    setIsIllustrative(false);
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

  const openEdit = (evt: EventItem) => {
    setEditing(evt);
    setTitle(evt.title);
    setSlug(evt.slug);
    setSlugManuallyEdited(true);
    setCategoryId(evt.categoryId);
    setDate(evt.date ?? "");
    setLocation(evt.location ?? "");
    setDescription(evt.description ?? "");
    setPhotos(evt.photos);
    setCoverImage(evt.coverImage ?? "");
    setStatus(evt.status);
    setFeatured(evt.featured);
    setIsIllustrative(Boolean(evt.isIllustrative));
    setError("");
    setNotice("");
    setIsFormOpen(true);
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugManuallyEdited) {
      setSlug(slugify(value));
    }
  };

  const handlePhotoUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setUploading(true);
    const added: EventPhoto[] = [];
    const errors: string[] = [];

    for (const file of Array.from(fileList)) {
      try {
        const src = await saveImageFile(file);
        added.push({
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          src,
          alt: title.trim() || file.name.replace(/\.[^/.]+$/, ""),
        });
      } catch (err) {
        errors.push(
          err instanceof Error
            ? err.message
            : `Failed to save "${file.name}".`
        );
      }
    }

    if (added.length > 0) {
      setPhotos((prev) => {
        const next = [...prev, ...added];
        return next;
      });
      if (!coverImage) {
        setCoverImage(added[0].src);
      }
    }

    if (errors.length > 0) {
      setError(errors.join(" "));
    }

    setUploading(false);
  };

  const removePhoto = (photoId: string) => {
    const target = photos.find((p) => p.id === photoId);
    const remaining = photos.filter((p) => p.id !== photoId);
    setPhotos(remaining);
    if (target && coverImage === target.src) {
      setCoverImage(remaining[0]?.src ?? "");
    }
  };

  const movePhoto = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= photos.length) return;
    const copy = [...photos];
    const temp = copy[index];
    copy[index] = copy[nextIndex];
    copy[nextIndex] = temp;
    setPhotos(copy);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      if (editing) {
        localEventsStore.updateEvent(editing.id, {
          title,
          slug,
          categoryId,
          date,
          location,
          description,
          photos,
          coverImage,
          coverAlt: title.trim(),
          status,
          featured,
          isIllustrative,
        });
        setNotice(
          `Event "${title.trim()}" saved as ${status} in this browser only.`
        );
      } else {
        localEventsStore.createEvent({
          title,
          slug,
          categoryId,
          date,
          location,
          description,
          photos,
          coverImage,
          coverAlt: title.trim(),
          status,
          featured,
          isIllustrative,
        });
        setNotice(
          `Event "${title.trim()}" created as ${status} in this browser only.`
        );
      }
      setIsFormOpen(false);
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError("");
    setNotice("");
    try {
      localEventsStore.deleteEvent(deleteTarget.id);
      for (const photo of deleteTarget.photos) {
        await deleteStoredImage(photo.src).catch(() => {});
      }
      if (deleteTarget.coverImage) {
        await deleteStoredImage(deleteTarget.coverImage).catch(() => {});
      }
      setNotice(`Event "${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete event.");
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
            Manage drafts, published events, featured highlights, and photos. In
            prototype mode, &ldquo;published&rdquo; means visible only in this
            browser.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={categories.length === 0}
          className="inline-flex items-center justify-center gap-2 bg-antique-gold px-5 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark disabled:opacity-50"
        >
          <Plus className="h-4 w-4" strokeWidth={1.6} />
          <span>Add Event</span>
        </button>
      </div>

      {categories.length === 0 && (
        <div className="border border-antique-gold/50 bg-cream p-4 text-xs text-charcoal">
          Create at least one category in the <strong>Categories</strong> tab
          before adding an event.
        </div>
      )}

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

      {/* Event Editor Form */}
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
              aria-label="Close event form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="evt-title"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Event Title *
              </label>
              <input
                id="evt-title"
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Royal Sangeet Celebration"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="evt-slug"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                URL Slug *
              </label>
              <input
                id="evt-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="royal-sangeet-celebration"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="evt-category"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Category *
              </label>
              <select
                id="evt-category"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                    {cat.visibility === "hidden" ? " (Hidden)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="evt-status"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Status
              </label>
              <select
                id="evt-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className={inputClass}
              >
                <option value="draft">Draft (hidden from public)</option>
                <option value="published">
                  Published (visible in this browser)
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="evt-date"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Event Date (Optional)
              </label>
              <input
                id="evt-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="evt-location"
                className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
              >
                Event Location (Optional)
              </label>
              <input
                id="evt-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or venue"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="evt-desc"
              className="mb-1.5 block text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase"
            >
              Short Description (Optional)
            </label>
            <textarea
              id="evt-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of the event setup and highlights..."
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
              <span>Mark as Featured</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={isIllustrative}
                onChange={(e) => setIsIllustrative(e.target.checked)}
                className="accent-antique-gold"
              />
              <span>Label images as Illustrative</span>
            </label>
          </div>

          {/* Multi-photo upload & reorder */}
          <div className="mt-7 border-t border-hairline pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.18em] text-charcoal uppercase">
                  Event Photos ({photos.length})
                </p>
                <p className="mt-1 text-xs font-light text-warm-grey">
                  Upload JPG, PNG, or WebP images (max 5 MB each). Select one
                  photo as the cover image (required before publishing).
                  Browser storage is temporary and has limits.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 border border-antique-gold bg-cream px-4 py-2.5 text-xs font-medium text-charcoal hover:bg-antique-gold hover:text-soft-white">
                <Upload className="h-4 w-4" />
                <span>{uploading ? "Uploading..." : "Upload Photos"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handlePhotoUpload(e.target.files);
                    e.target.value = "";
                  }}
                  disabled={uploading}
                />
              </label>
            </div>

            {photos.length > 0 && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {photos.map((photo, idx) => {
                  const isCover = coverImage === photo.src;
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
                        <ResolvedImage
                          src={photo.src}
                          alt={photo.alt}
                          className="h-full w-full object-cover"
                        />
                        {isCover && (
                          <span className="absolute left-2 top-2 bg-antique-gold px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] text-soft-white uppercase">
                            Cover
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 p-2.5 text-xs">
                        <button
                          type="button"
                          onClick={() => setCoverImage(photo.src)}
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
                            className="border border-hairline p-1 text-charcoal disabled:opacity-30"
                            aria-label="Move photo earlier"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePhoto(idx, 1)}
                            disabled={idx === photos.length - 1}
                            className="border border-hairline p-1 text-charcoal disabled:opacity-30"
                            aria-label="Move photo later"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePhoto(photo.id)}
                            className="border border-hairline p-1 text-red-700 hover:bg-red-50"
                            aria-label="Remove photo"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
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
              className="bg-charcoal px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold"
            >
              {editing ? "Save Changes" : "Save Event"}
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

      {/* Search & Filters */}
      <div className="grid gap-3 border border-hairline bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-grey" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events by name..."
            className={`${inputClass} pl-9`}
            aria-label="Search events by name"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className={inputClass}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) =>
            setFilterStatus(e.target.value as "all" | EventStatus)
          }
          className={inputClass}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="border border-hairline bg-white px-6 py-14 text-center">
          <p className="font-serif text-2xl text-charcoal">
            No matching events
          </p>
          <p className="mt-2 text-sm font-light text-warm-grey">
            Try adjusting your search or filters, or add a new event.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvents.map((evt) => {
            const cat = categoryMap.get(evt.categoryId);
            return (
              <div
                key={evt.id}
                className="flex flex-col gap-4 border border-hairline bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="relative h-24 w-full shrink-0 overflow-hidden border border-hairline bg-cream sm:w-32">
                  <ResolvedImage
                    src={evt.coverImage}
                    alt={evt.coverAlt || evt.title}
                    className="h-full w-full object-cover"
                  />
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
                    {cat?.visibility === "hidden" && (
                      <span className="bg-stone-200 px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] text-stone-700 uppercase">
                        Category Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-light text-warm-grey">
                    {cat?.name ?? "Uncategorised"} · {evt.photos.length}{" "}
                    {evt.photos.length === 1 ? "photo" : "photos"}
                    {evt.date ? ` · ${evt.date}` : ""}
                    {evt.location ? ` · ${evt.location}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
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
                    cat?.visibility === "visible" && (
                      <Link
                        href={`/events/view?slug=${encodeURIComponent(evt.slug)}`}
                        className="text-[11px] font-medium tracking-[0.14em] text-antique-gold-dark uppercase hover:underline"
                      >
                        View
                      </Link>
                    )}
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
          aria-label="Confirm event deletion"
        >
          <div className="w-full max-w-md border border-hairline bg-ivory p-6 shadow-2xl">
            <h3 className="font-serif text-2xl text-charcoal">Delete Event?</h3>
            <p className="mt-3 text-sm font-light leading-relaxed text-warm-grey">
              Are you sure you want to permanently remove{" "}
              <strong className="font-medium text-charcoal">
                {deleteTarget.title}
              </strong>{" "}
              from this browser?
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
