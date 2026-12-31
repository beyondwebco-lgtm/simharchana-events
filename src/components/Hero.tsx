import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";

export function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-navy-950 pt-20"
    >
      <div className="absolute inset-0">
        <Image
          src="/images/hero-wedding.jpg"
          alt="Grand Indian wedding reception stage illuminated with warm golden chandeliers and floral garlands"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(5,11,24,0.92) 0%, rgba(5,11,24,0.78) 45%, rgba(77,8,20,0.42) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(5,11,24,0.45) 0%, transparent 35%, rgba(5,11,24,0.96) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-3xl">
          <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-navy-950/65 px-4 py-2 text-xs font-medium tracking-[0.14em] text-gold-300 uppercase backdrop-blur-sm sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-400" />
            <span>{siteConfig.name}</span>
          </div>

          <h1 className="animate-fade-up animate-delay-1 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-ivory-50 sm:text-5xl lg:text-6xl">
            {siteConfig.heroHeading}
          </h1>

          <p className="animate-fade-up animate-delay-2 mt-6 max-w-2xl text-base leading-relaxed text-ivory-200 sm:text-lg lg:text-xl">
            {siteConfig.heroDescription}
          </p>

          <div className="animate-fade-up animate-delay-3 mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-8 py-4 text-sm font-semibold tracking-wide text-navy-950 shadow-xl shadow-gold-500/20 transition-all hover:brightness-110 sm:text-base"
            >
              <span>Plan Your Event</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#services"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400/50 bg-navy-950/50 px-8 py-4 text-sm font-semibold tracking-wide text-ivory-50 backdrop-blur-sm transition-all hover:border-gold-300 hover:bg-maroon-800/50 sm:text-base"
            >
              Explore Services
            </Link>
          </div>

          <blockquote className="animate-fade-up animate-delay-3 mt-12 border-l-2 border-gold-400/70 pl-4">
            <p className="font-serif text-sm italic tracking-wide text-gold-300/95 sm:text-base">
              &ldquo;{siteConfig.tagline}&rdquo;
            </p>
          </blockquote>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent"
      />
    </section>
  );
}
