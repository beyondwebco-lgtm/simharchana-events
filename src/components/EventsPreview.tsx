"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEventsData } from "@/hooks/useEventsData";
import { ResolvedImage } from "@/components/ResolvedImage";

export function EventsPreview() {
  const { visibleCategories, featuredPublishedEvents, publishedEvents } =
    useEventsData();

  const categoryMap = new Map(
    visibleCategories.map((cat) => [cat.id, cat.name])
  );

  const previewEvents =
    featuredPublishedEvents.length > 0
      ? featuredPublishedEvents.slice(0, 3)
      : publishedEvents.slice(0, 3);

  return (
    <section
      id="events-preview"
      className="bg-ivory py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label">Our Portfolio</p>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-charcoal sm:text-5xl lg:text-[3.4rem]">
            Celebrations Worth
            <span className="mt-1 block italic font-normal text-charcoal/90">
              Remembering
            </span>
          </h2>
          <div className="editorial-divider mx-auto mt-7" />
          <p className="mt-6 text-sm font-light leading-[1.85] text-warm-grey sm:text-base">
            Explore the occasions, details, and moments brought together for
            memorable celebrations.
          </p>
        </div>

        {/* Category cards */}
        {visibleCategories.length > 0 ? (
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleCategories.slice(0, 4).map((category) => {
              const count = publishedEvents.filter(
                (evt) => evt.categoryId === category.id
              ).length;
              return (
                <Link
                  key={category.id}
                  href={`/events/category?slug=${encodeURIComponent(category.slug)}`}
                  className="group flex flex-col overflow-hidden border border-hairline bg-cream transition-colors duration-300 hover:border-antique-gold"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream">
                    <ResolvedImage
                      src={category.coverImage}
                      alt={category.coverAlt || category.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-obsidian/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-light uppercase">
                        {count} {count === 1 ? "Event" : "Events"}
                      </p>
                      <h3 className="mt-1.5 font-serif text-2xl font-normal text-soft-white">
                        {category.name}
                      </h3>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-16 border border-hairline bg-cream p-12 text-center">
            <p className="font-serif text-2xl text-charcoal">
              No event categories published yet
            </p>
            <p className="mt-2 text-sm font-light text-warm-grey">
              Add categories and published events from the Admin Prototype to
              preview them here.
            </p>
          </div>
        )}

        {/* Featured events */}
        {previewEvents.length > 0 && (
          <div className="mt-20">
            <div className="mb-8 flex flex-col items-start justify-between gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="editorial-label">Featured Highlights</p>
                <h3 className="mt-2 font-serif text-3xl font-normal text-charcoal">
                  Selected Events
                </h3>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:text-antique-gold-dark"
              >
                <span>View All Events</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </div>

            <div className="grid gap-7 md:grid-cols-3">
              {previewEvents.map((evt) => (
                <Link
                  key={evt.id}
                  href={`/events/view?slug=${encodeURIComponent(evt.slug)}`}
                  className="group flex flex-col border border-hairline bg-ivory transition-colors duration-300 hover:border-antique-gold"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                    <ResolvedImage
                      src={evt.coverImage}
                      alt={evt.coverAlt || evt.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    {evt.isIllustrative && (
                      <span className="absolute left-3 top-3 bg-obsidian/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase backdrop-blur-sm">
                        Illustrative
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-dark uppercase">
                      {categoryMap.get(evt.categoryId) || "Event"}
                      {evt.isDemo ? " · Demo" : ""}
                    </p>
                    <h4 className="mt-2 font-serif text-2xl font-medium leading-snug text-charcoal group-hover:text-antique-gold-dark">
                      {evt.title}
                    </h4>
                    {(evt.date || evt.location) && (
                      <p className="mt-2 text-xs font-light text-warm-grey">
                        {[evt.date, evt.location].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/events"
            className="inline-flex items-center justify-center bg-charcoal px-9 py-4 text-[11px] font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:bg-antique-gold"
          >
            Explore All Events
          </Link>
          <Link
            href="/#contact"
            className="inline-flex items-center justify-center border border-charcoal px-9 py-4 text-[11px] font-medium tracking-[0.22em] text-charcoal uppercase transition-colors hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
          >
            Plan Your Event
          </Link>
        </div>
      </div>
    </section>
  );
}
