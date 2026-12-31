"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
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
      prev === null
        ? null
        : (prev - 1 + filteredItems.length) % filteredItems.length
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
    <section id="gallery" className="bg-ivory py-24 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label">Moments to Remember</p>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-charcoal sm:text-5xl lg:text-[3.4rem]">
            A Glimpse Into
            <span className="mt-1 block italic font-normal text-charcoal/90">
              Beautiful Celebrations
            </span>
          </h2>
          <div className="editorial-divider mx-auto mt-7" />
          <p className="mt-6 text-sm font-light leading-[1.85] text-warm-grey sm:text-base">
            Curated highlights across weddings, traditional ceremonies, musical
            evenings, and grand arrangements. Images marked{" "}
            <span className="font-medium text-charcoal">Illustrative</span> are
            temporary placeholders.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-b border-hairline pb-4"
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
                className={`relative pb-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors focus:outline-none focus-visible:text-antique-gold-dark ${
                  isActive
                    ? "text-charcoal"
                    : "text-warm-grey hover:text-charcoal"
                }`}
              >
                {category}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[17px] h-[2px] bg-antique-gold transition-opacity duration-300 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Editorial Masonry-Inspired Grid */}
        <div className="mt-12 columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
          {filteredItems.map((item, idx) => {
            const isPortrait = idx % 3 === 0 || idx % 5 === 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative block w-full break-inside-avoid overflow-hidden border border-hairline bg-cream text-left transition-colors duration-300 hover:border-antique-gold/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
                aria-label={`View ${item.title} in lightbox`}
              >
                <div
                  className={`relative w-full overflow-hidden ${
                    isPortrait ? "aspect-[4/5]" : "aspect-[4/3]"
                  }`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/45" />

                  {item.isPlaceholder && (
                    <span className="absolute left-3 top-3 bg-obsidian/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase backdrop-blur-sm">
                      Illustrative
                    </span>
                  )}

                  <div className="absolute inset-x-0 bottom-0 translate-y-2 p-6 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-light uppercase">
                      {item.category}
                    </p>
                    <p className="mt-1 font-serif text-xl font-medium text-soft-white">
                      {item.title}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/96 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={closeLightbox}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex w-full items-center justify-between gap-4 border-b border-soft-white/15 pb-4">
              <div>
                <p className="text-[10px] font-medium tracking-[0.24em] text-antique-gold-light uppercase">
                  {activeItem.category}
                  {activeItem.isPlaceholder ? " • Illustrative Image" : ""}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-normal text-soft-white sm:text-3xl">
                  {activeItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-soft-white/25 text-soft-white transition-colors hover:border-antique-gold-light hover:text-antique-gold-light focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold-light"
                aria-label="Close lightbox"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="relative h-[62vh] w-full overflow-hidden bg-black sm:h-[70vh]">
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
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-soft-white/30 bg-obsidian/70 text-soft-white transition-colors hover:border-antique-gold-light hover:text-antique-gold-light focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold-light"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-soft-white/30 bg-obsidian/70 text-soft-white transition-colors hover:border-antique-gold-light hover:text-antique-gold-light focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold-light"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </>
              )}
            </div>

            <p className="mt-4 text-[11px] font-light tracking-[0.18em] text-soft-white/65 uppercase">
              {lightboxIndex + 1} / {filteredItems.length} — Arrow keys to
              navigate · Esc to close
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
