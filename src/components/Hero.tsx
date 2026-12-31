import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-obsidian pt-20 lg:pt-[88px]"
    >
      {/* Background Photography */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-wedding.jpg"
          alt="Elegant Indian wedding reception stage adorned with warm chandeliers and floral garlands"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(27,28,27,0.58) 0%, rgba(27,28,27,0.52) 45%, rgba(27,28,27,0.72) 100%)",
          }}
        />
      </div>

      {/* Centred Editorial Content */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-5 py-24 text-center sm:px-8 lg:py-32">
        <p className="animate-editorial text-[11px] font-medium tracking-[0.34em] text-antique-gold-light uppercase">
          {siteConfig.heroLabel}
        </p>

        <h1 className="animate-editorial animate-editorial-1 mt-6 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.01em] text-soft-white sm:text-6xl lg:text-[4.65rem]">
          Creating Celebrations
          <span className="mt-1 block italic font-normal text-soft-white/95">
            Worth Remembering
          </span>
        </h1>

        <p className="animate-editorial animate-editorial-2 mt-7 max-w-xl text-sm font-light leading-[1.85] tracking-[0.02em] text-soft-white/85 sm:text-base">
          {siteConfig.heroDescription}
        </p>

        <div className="animate-editorial animate-editorial-3 mt-11 flex w-full max-w-sm flex-col items-stretch justify-center gap-4 sm:max-w-none sm:flex-row sm:items-center">
          <Link
            href="#services"
            className="inline-flex items-center justify-center bg-antique-gold px-8 py-4 text-[11px] font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            Explore Our Services
          </Link>
          <Link
            href="#contact"
            className="inline-flex items-center justify-center border border-soft-white/55 px-8 py-4 text-[11px] font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:border-antique-gold-light hover:bg-soft-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-soft-white"
          >
            Plan Your Event
          </Link>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to About Us"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-soft-white/70 transition-colors hover:text-antique-gold-light"
      >
        <span className="text-[10px] font-medium tracking-[0.28em] uppercase">
          Scroll
        </span>
        <span className="h-9 w-px bg-gradient-to-b from-antique-gold-light/85 to-transparent" />
      </a>
    </section>
  );
}
