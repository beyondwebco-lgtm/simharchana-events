"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ResolvedImage } from "@/components/ResolvedImage";
import { useEventsData } from "@/hooks/useEventsData";

function EventDetailContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";
  const { hydrated, visibleCategories, publishedEvents } = useEventsData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const eventItem = publishedEvents.find((evt) => evt.slug === slug);
  const category = eventItem
    ? visibleCategories.find((cat) => cat.id === eventItem.categoryId)
    : undefined;

  const galleryPhotos = useMemo(() => {
    if (!eventItem) return [];
    if (eventItem.photos.length > 0) return eventItem.photos;
    if (eventItem.coverImage) {
      return [
        {
          id: "cover-only",
          src: eventItem.coverImage,
          alt: eventItem.coverAlt || eventItem.title,
          isIllustrative: eventItem.isIllustrative,
        },
      ];
    }
    return [];
  }, [eventItem]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
    );
  }, [galleryPhotos.length]);
  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % galleryPhotos.length
    );
  }, [galleryPhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  if (!hydrated && !eventItem) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 py-28 text-center">
        <p className="text-xs tracking-[0.2em] text-warm-grey uppercase">
          Loading event...
        </p>
      </div>
    );
  }

  if (!eventItem) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-28 text-center">
        <p className="editorial-label">Portfolio</p>
        <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
          Event Not Available
        </h1>
        <p className="mt-4 text-sm font-light leading-[1.85] text-warm-grey">
          This event may be saved as a draft, belong to a hidden category, or no
          longer exist in this browser&apos;s portfolio.
        </p>
        <Link
          href="/events"
          className="mt-8 inline-flex items-center gap-2 border border-charcoal px-7 py-3.5 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>Back to Events</span>
        </Link>
      </div>
    );
  }

  const activePhoto =
    lightboxIndex !== null ? galleryPhotos[lightboxIndex] ?? null : null;

  return (
    <>
      <section className="border-b border-hairline bg-cream py-12 sm:py-16">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium tracking-[0.2em] text-warm-grey uppercase">
            <Link
              href={
                category
                  ? `/events/category?slug=${encodeURIComponent(category.slug)}`
                  : "/events"
              }
              className="inline-flex items-center gap-2 transition-colors hover:text-charcoal"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{category ? category.name : "Events"}</span>
            </Link>
          </div>

          <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {category && (
                <p className="editorial-label">
                  {category.name}
                  {eventItem.isDemo ? " · Demo Showcase" : ""}
                </p>
              )}
              <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.1] text-charcoal sm:text-5xl lg:text-6xl">
                {eventItem.title}
              </h1>

              {(eventItem.date || eventItem.location) && (
                <div className="mt-5 flex flex-wrap gap-6 text-xs font-light tracking-[0.06em] text-warm-grey">
                  {eventItem.date && (
                    <span className="inline-flex items-center gap-2">
                      <Calendar
                        className="h-3.5 w-3.5 text-antique-gold-dark"
                        strokeWidth={1.6}
                      />
                      {eventItem.date}
                    </span>
                  )}
                  {eventItem.location && (
                    <span className="inline-flex items-center gap-2">
                      <MapPin
                        className="h-3.5 w-3.5 text-antique-gold-dark"
                        strokeWidth={1.6}
                      />
                      {eventItem.location}
                    </span>
                  )}
                </div>
              )}

              {eventItem.description && (
                <p className="mt-6 max-w-2xl text-[15px] font-light leading-[1.85] text-warm-grey">
                  {eventItem.description}
                </p>
              )}
            </div>

            <div className="lg:col-span-4 lg:text-right">
              <Link
                href={`/?event=${encodeURIComponent(
                  category?.name || eventItem.title
                )}#contact`}
                className="inline-flex items-center justify-center bg-antique-gold px-8 py-4 text-[11px] font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark"
              >
                Plan a Similar Event
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Cover Image */}
      {eventItem.coverImage && (
        <section className="bg-ivory pt-12 sm:pt-16">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="relative aspect-[16/9] max-h-[620px] w-full overflow-hidden border border-hairline bg-cream">
              <ResolvedImage
                src={eventItem.coverImage}
                alt={eventItem.coverAlt || eventItem.title}
                className="h-full w-full object-cover"
                loading="eager"
              />
              {eventItem.isIllustrative && (
                <span className="absolute left-4 top-4 bg-obsidian/80 px-3 py-1.5 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase">
                  Illustrative Image
                </span>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery */}
      {galleryPhotos.length > 0 && (
        <section className="bg-ivory py-16 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 flex items-end justify-between border-b border-hairline pb-4">
              <div>
                <p className="editorial-label">Photo Gallery</p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-charcoal">
                  Event Moments
                </h2>
              </div>
              <p className="text-xs font-light tracking-[0.14em] text-warm-grey uppercase">
                {galleryPhotos.length}{" "}
                {galleryPhotos.length === 1 ? "Photo" : "Photos"}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleryPhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group relative aspect-[4/3] w-full overflow-hidden border border-hairline bg-cream transition-colors hover:border-antique-gold focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
                  aria-label={`Open photo ${index + 1}: ${photo.alt}`}
                >
                  <ResolvedImage
                    src={photo.src}
                    alt={photo.alt}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  {photo.isIllustrative && (
                    <span className="absolute left-3 top-3 bg-obsidian/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase">
                      Illustrative
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/96 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt}
          onClick={closeLightbox}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex w-full items-center justify-between gap-4 border-b border-soft-white/15 pb-3">
              <p className="text-xs font-light tracking-[0.14em] text-soft-white/80">
                {activePhoto.alt}
              </p>
              <button
                type="button"
                onClick={closeLightbox}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-soft-white/25 text-soft-white hover:border-antique-gold-light hover:text-antique-gold-light"
                aria-label="Close lightbox"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="relative flex h-[64vh] w-full items-center justify-center bg-black sm:h-[72vh]">
              <ResolvedImage
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-full max-w-full object-contain"
                loading="eager"
              />
              {galleryPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-soft-white/30 bg-obsidian/70 text-soft-white hover:border-antique-gold-light hover:text-antique-gold-light"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-soft-white/30 bg-obsidian/70 text-soft-white hover:border-antique-gold-light hover:text-antique-gold-light"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </>
              )}
            </div>

            <p className="mt-4 text-[11px] font-light tracking-[0.18em] text-soft-white/65 uppercase">
              {lightboxIndex + 1} / {galleryPhotos.length} — Arrow keys to
              navigate · Esc to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function EventDetailPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-20 lg:pt-[88px]">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1320px] px-5 py-28 text-center">
              <p className="text-xs tracking-[0.2em] text-warm-grey uppercase">
                Loading...
              </p>
            </div>
          }
        >
          <EventDetailContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
