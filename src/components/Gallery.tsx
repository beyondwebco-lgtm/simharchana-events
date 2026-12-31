"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import {
  galleryCategories,
  galleryItems,
  type GalleryCategory,
} from "@/data/gallery";

export function Gallery() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(
    () =>
      activeCategory === "All"
        ? galleryItems
        : galleryItems.filter((item) => item.category === activeCategory),
    [activeCategory]
  );

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  }, [filteredItems.length]);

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

  const activeItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <section
      id="gallery"
      className="relative border-y border-gold-500/15 bg-navy-900 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase sm:text-sm">
            Gallery
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-ivory-50 sm:text-4xl lg:text-5xl">
            Moments &amp; Celebrations
          </h2>
          <div className="gold-divider mt-5">
            <span className="h-2 w-2 rotate-45 bg-gold-400" />
          </div>
          <p className="mt-5 text-base leading-relaxed text-ivory-200 sm:text-lg">
            Browse glimpses of stage styling, traditional ceremonies, musical
            nights, and special entries. Items marked{" "}
            <span className="font-medium text-gold-300">Placeholder</span> are
            temporary visuals until client photos for those categories are added.
          </p>
        </div>

        {/* Category filter tabs */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          role="tablist"
          aria-label="Gallery categories"
        >
          {galleryCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveCategory(category);
                  setLightboxIndex(null);
                }}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 ${
                  isActive
                    ? "bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 text-navy-950 shadow-lg shadow-gold-500/20"
                    : "border border-gold-500/25 bg-navy-950/60 text-ivory-200 hover:border-gold-400/60 hover:text-gold-300"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Photo grid */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative overflow-hidden rounded-2xl border border-gold-500/20 bg-navy-950 text-left shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              aria-label={`View ${item.title} in lightbox`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />

                {item.isPlaceholder && (
                  <span className="absolute left-3 top-3 rounded-full border border-gold-300/60 bg-navy-950/85 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-300 uppercase backdrop-blur-sm">
                    Placeholder
                  </span>
                )}

                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/35 bg-navy-950/70 text-gold-300 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-300 uppercase">
                    {item.category}
                  </p>
                  <p className="mt-1 font-serif text-base font-semibold text-ivory-50 sm:text-lg">
                    {item.title}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/95 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex w-full items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">
                  {activeItem.category}
                  {activeItem.isPlaceholder ? " • Placeholder Image" : ""}
                </p>
                <h3 className="mt-0.5 font-serif text-lg font-semibold text-ivory-50 sm:text-2xl">
                  {activeItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-navy-900 text-ivory-100 transition-colors hover:border-gold-300 hover:text-gold-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                aria-label="Close lightbox"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative h-[62vh] w-full overflow-hidden rounded-2xl border border-gold-500/30 bg-black sm:h-[70vh]">
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/40 bg-navy-950/80 text-ivory-100 backdrop-blur-sm transition-colors hover:border-gold-300 hover:text-gold-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/40 bg-navy-950/80 text-ivory-100 backdrop-blur-sm transition-colors hover:border-gold-300 hover:text-gold-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            <p className="mt-4 text-sm text-ivory-300">
              {lightboxIndex + 1} / {filteredItems.length} — Use arrow keys to
              navigate or press Escape to close
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
