"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ResolvedImage } from "@/components/ResolvedImage";
import { useEventsData } from "@/hooks/useEventsData";

export default function EventsPage() {
  const { visibleCategories, publishedEvents, featuredPublishedEvents } =
    useEventsData();

  const categoryMap = new Map(
    visibleCategories.map((cat) => [cat.id, cat.name])
  );

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-20 lg:pt-[88px]">
        {/* Header */}
        <section className="border-b border-hairline bg-cream py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <p className="editorial-label">Our Portfolio</p>
            <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.1] text-charcoal sm:text-5xl lg:text-6xl">
              Celebrations Worth{" "}
              <span className="italic font-normal">Remembering</span>
            </h1>
            <div className="editorial-divider mx-auto mt-7" />
            <p className="mt-6 text-sm font-light leading-[1.85] text-warm-grey sm:text-base">
              Explore the occasions, details, and moments brought together for
              memorable celebrations.
            </p>
            <p className="mt-4 inline-block border border-antique-gold/40 bg-ivory px-4 py-1.5 text-[10.5px] font-medium tracking-[0.14em] text-warm-grey uppercase">
              Prototype Portfolio · Demo &amp; Browser-Local Data
            </p>
          </div>
        </section>

        {/* Categories */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 flex flex-col items-start justify-between gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="editorial-label">Browse by Occasion</p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                  Event Categories
                </h2>
              </div>
              <p className="text-xs font-light tracking-[0.14em] text-warm-grey uppercase">
                {visibleCategories.length}{" "}
                {visibleCategories.length === 1 ? "Category" : "Categories"}
              </p>
            </div>

            {visibleCategories.length === 0 ? (
              <div className="border border-hairline bg-cream px-6 py-16 text-center">
                <p className="font-serif text-3xl text-charcoal">
                  No categories available yet
                </p>
                <p className="mt-3 text-sm font-light text-warm-grey">
                  Visible event categories added in the Admin Prototype will
                  appear here.
                </p>
                <Link
                  href="/admin"
                  className="mt-6 inline-flex items-center justify-center border border-charcoal px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
                >
                  Open Admin Prototype
                </Link>
              </div>
            ) : (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {visibleCategories.map((category) => {
                  const count = publishedEvents.filter(
                    (evt) => evt.categoryId === category.id
                  ).length;

                  return (
                    <Link
                      key={category.id}
                      href={`/events/category?slug=${encodeURIComponent(
                        category.slug
                      )}`}
                      className="group flex flex-col overflow-hidden border border-hairline bg-cream transition-colors duration-300 hover:border-antique-gold"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                        <ResolvedImage
                          src={category.coverImage}
                          alt={category.coverAlt || category.name}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/65 via-obsidian/10 to-transparent" />
                        <div className="absolute inset-x-0 bottom-0 p-6">
                          <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-light uppercase">
                            {count} {count === 1 ? "Event" : "Events"}
                          </p>
                          <h3 className="mt-1 font-serif text-3xl font-normal text-soft-white">
                            {category.name}
                          </h3>
                        </div>
                      </div>
                      {category.description && (
                        <div className="flex flex-1 flex-col justify-between bg-ivory p-6">
                          <p className="text-[13.5px] font-light leading-[1.75] text-warm-grey">
                            {category.description}
                          </p>
                          <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase group-hover:text-antique-gold-dark">
                            <span>View Category</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                              strokeWidth={1.6}
                            />
                          </span>
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Featured Events */}
        {featuredPublishedEvents.length > 0 && (
          <section className="border-t border-hairline bg-cream py-20 sm:py-24">
            <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
              <div className="mb-10 border-b border-hairline pb-4">
                <p className="editorial-label">Featured Highlights</p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                  Featured Events
                </h2>
              </div>

              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {featuredPublishedEvents.map((evt) => (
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
                        <span className="absolute left-3 top-3 bg-obsidian/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase">
                          Illustrative
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-dark uppercase">
                        {categoryMap.get(evt.categoryId) || "Event"}
                        {evt.isDemo ? " · Demo" : ""}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-medium leading-snug text-charcoal group-hover:text-antique-gold-dark">
                        {evt.title}
                      </h3>
                      {(evt.date || evt.location) && (
                        <p className="mt-2 text-xs font-light text-warm-grey">
                          {[evt.date, evt.location].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      {evt.description && (
                        <p className="mt-3 flex-1 text-[13.5px] font-light leading-[1.7] text-warm-grey">
                          {evt.description}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="border-t border-hairline bg-ivory py-20 text-center sm:py-24">
          <div className="mx-auto max-w-2xl px-5">
            <p className="editorial-label">Let&apos;s Begin</p>
            <h2 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
              Planning an Upcoming{" "}
              <span className="italic font-normal">Celebration?</span>
            </h2>
            <p className="mt-5 text-sm font-light leading-[1.85] text-warm-grey sm:text-base">
              Share your occasion and ideas with us, and let&apos;s bring your
              celebration to life.
            </p>
            <Link
              href="/#contact"
              className="mt-9 inline-flex items-center justify-center bg-antique-gold px-10 py-4 text-[11px] font-medium tracking-[0.24em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark"
            >
              Plan Your Event
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
