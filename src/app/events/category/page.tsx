"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { isConvexConfigured } from "@/components/ConvexClientProvider";
import { ConvexErrorBoundary } from "@/components/ConvexErrorBoundary";

interface PublicCategory {
  _id: Id<"categories">;
  name: string;
  slug: string;
  description?: string;
  coverUrl: string | null;
  coverAlt?: string;
}

interface PublicEvent {
  _id: string;
  title: string;
  slug: string;
  date?: string;
  location?: string;
  coverUrl: string | null;
  coverAlt?: string;
  isIllustrative?: boolean;
}

function CategoryViewInner() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";

  const category = useQuery(
    api.categories.getVisibleBySlug,
    slug ? { slug } : "skip"
  ) as PublicCategory | null | undefined;

  const events = useQuery(
    api.events.listPublished,
    category?._id ? { categoryId: category._id } : "skip"
  ) as PublicEvent[] | undefined;

  if (!slug || category === null) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-28 text-center sm:px-8">
        <p className="editorial-label">Portfolio</p>
        <h1 className="mt-4 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
          Category Not Available
        </h1>
        <p className="mt-4 text-sm font-light leading-[1.85] text-warm-grey">
          This event category could not be found or is currently hidden from the
          public portfolio.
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

  if (category === undefined || events === undefined) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 py-28 text-center">
        <p className="text-xs tracking-[0.2em] text-warm-grey uppercase">
          Loading category...
        </p>
      </div>
    );
  }

  return (
    <>
      <section className="border-b border-hairline bg-cream">
        {category.coverUrl && (
          <div className="relative h-64 w-full overflow-hidden bg-obsidian sm:h-80 lg:h-96">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={category.coverUrl}
              alt={category.coverAlt || category.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-obsidian/55" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
              <p className="text-[11px] font-medium tracking-[0.3em] text-antique-gold-light uppercase">
                Event Category
              </p>
              <h1 className="mt-3 font-serif text-4xl font-normal text-soft-white sm:text-5xl lg:text-6xl">
                {category.name}
              </h1>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-warm-grey uppercase transition-colors hover:text-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>All Event Categories</span>
          </Link>

          {!category.coverUrl && (
            <h1 className="mt-5 font-serif text-4xl font-normal text-charcoal sm:text-5xl">
              {category.name}
            </h1>
          )}

          {category.description && (
            <p className="mt-5 max-w-2xl text-sm font-light leading-[1.85] text-warm-grey sm:text-base">
              {category.description}
            </p>
          )}
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          {events.length === 0 ? (
            <div className="border border-hairline bg-cream px-6 py-16 text-center">
              <p className="font-serif text-3xl text-charcoal">
                No published events in this category yet
              </p>
              <p className="mt-3 text-sm font-light text-warm-grey">
                Check back soon or explore our other celebration categories.
              </p>
              <Link
                href="/events"
                className="mt-7 inline-flex items-center justify-center border border-charcoal px-7 py-3 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
              >
                Browse Other Categories
              </Link>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((evt) => (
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
                    <h2 className="font-serif text-2xl font-medium leading-snug text-charcoal group-hover:text-antique-gold-dark">
                      {evt.title}
                    </h2>
                    {(evt.date || evt.location) && (
                      <p className="mt-2 text-xs font-light text-warm-grey">
                        {[evt.date, evt.location].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase group-hover:text-antique-gold-dark">
                      <span>View Event</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                        strokeWidth={1.6}
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function CategoryPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-20 lg:pt-[88px]">
        {isConvexConfigured() ? (
          <ConvexErrorBoundary fallbackTitle="Unable to load category">
            <Suspense
              fallback={
                <div className="mx-auto max-w-[1320px] px-5 py-28 text-center">
                  <p className="text-xs tracking-[0.2em] text-warm-grey uppercase">
                    Loading...
                  </p>
                </div>
              }
            >
              <CategoryViewInner />
            </Suspense>
          </ConvexErrorBoundary>
        ) : (
          <div className="mx-auto max-w-2xl px-5 py-28 text-center">
            <p className="font-serif text-3xl text-charcoal">
              Convex connection required
            </p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
