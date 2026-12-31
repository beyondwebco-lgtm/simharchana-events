import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-maroon-900 via-navy-900 to-navy-950 py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,168,67,0.16),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-bold leading-tight text-ivory-50 sm:text-4xl lg:text-5xl">
          Let&apos;s Make Your Celebration Memorable
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ivory-200 sm:text-lg">
          Tell us about your event, and let&apos;s bring your ideas to life.
        </p>
        <div className="mt-9">
          <Link
            href="#contact"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-9 py-4 text-sm font-semibold tracking-wide text-navy-950 shadow-xl shadow-gold-500/25 transition-all hover:brightness-110 sm:text-base"
          >
            <span>Plan Your Event</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
