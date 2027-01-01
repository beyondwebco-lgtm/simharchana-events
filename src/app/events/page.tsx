"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { isConvexConfigured } from "@/components/ConvexClientProvider";
import { ConvexErrorBoundary } from "@/components/ConvexErrorBoundary";

interface PublicCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  coverUrl: string | null;
  coverAlt?: string;
  publishedEventCount: number;
}

interface PublicEvent {
  _id: string;
  title: string;
  slug: string;
  categoryName: string;
  date?: string;
  location?: string;
  description?: string;
  coverUrl: string | null;
  coverAlt?: string;
  isIllustrative?: boolean;
}

function EventsLandingInner() {
  const categories = useQuery(api.categories.listVisible) as
    | PublicCategory[]
    | undefined;
  const featured = useQuery(api.events.listPublished, {
    featuredOnly: true,
  }) as PublicEvent[] | undefined;

  return (
    <>
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="mb-10 flex flex-col items-start justify-between gap-2 border-b border-hairline pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">Browse by Occasion</p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                Event Categories
              </h2>
            </div>
            {categories && (
              <p className="text-xs font-light tracking-[0.14em] text-warm-grey uppercase">
                {categories.length}{" "}
                {categories.length === 1 ? "Category" : "Categories"}
              </p>
            )}
          </div>

          {categories === undefined ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="aspect-[4/3] animate-pulse border border-hairline bg-cream"
                />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="border border-hairline bg-cream px-6 py-16 text-center">
              <p className="font-serif text-3xl text-charcoal">
                No categories published yet
              </p>
              <p className="mt-3 text-sm font-light text-warm-grey">
                Categories added and set to visible in the Admin Portal will
                appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  href={`/events/category?slug=${encodeURIComponent(
                    category.slug
                  )}`}
                  className="group flex flex-col overflow-hidden border border-hairline bg-cream transition-colors duration-300 hover:border-antique-gold"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                    {category.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={category.coverUrl}
                        alt={category.coverAlt || category.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-obsidian/90 px-6 text-center">
                        <span className="font-serif text-3xl text-antique-gold-light">
                          {category.name}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/65 via-obsidian/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-light uppercase">
                        {category.publishedEventCount}{" "}
                        {category.publishedEventCount === 1
                          ? "Event"
                          : "Events"}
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
                        <span>Explore Category</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                          strokeWidth={1.6}
                        />
                      </span>
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {featured && featured.length > 0 && (
        <section className="border-t border-hairline bg-cream py-20 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 border-b border-hairline pb-4">
              <p className="editorial-label">Featured Highlights</p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                Featured Events
              </h2>
            </div>

            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((evt) => (
                <Link
                  key={evt._id}
                  href={`/events/view?slug=${encodeURIComponent(evt.slug)}`}
                  className="group flex flex-col border border-hairline bg-ivory transition-colors duration-300 hover:border-antique-gold"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
                    {evt.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={evt.coverUrl}
                        alt={evt.coverAlt || evt.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="h-full w-full bg-cream" />
                    )}
                    {evt.isIllustrative && (
                      <span className="absolute left-3 top-3 bg-obsidian/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase">
                        Illustrative
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[10px] font-medium tracking-[0.22em] text-antique-gold-dark uppercase">
                      {evt.categoryName}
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
    </>
  );
}

export default function EventsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-20 lg:pt-[88px]">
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
          </div>
        </section>

        {isConvexConfigured() ? (
          <ConvexErrorBoundary fallbackTitle="Unable to load portfolio">
            <EventsLandingInner />
          </ConvexErrorBoundary>
        ) : (
          <section className="px-5 py-24">
            <div className="mx-auto max-w-2xl border border-antique-gold/50 bg-cream p-10 text-center">
              <p className="font-serif text-3xl text-charcoal">
                Convex connection required
              </p>
              <p className="mt-3 text-sm font-light text-warm-grey">
                Configure <code className="text-charcoal">NEXT_PUBLIC_CONVEX_URL</code>{" "}
                and deploy the Convex functions to display live events.
              </p>
            </div>
          </section>
        )}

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
