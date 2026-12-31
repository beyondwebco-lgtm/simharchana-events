import Image from "next/image";
import Link from "next/link";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-obsidian py-28 sm:py-36">
      <div className="absolute inset-0">
        <Image
          src="/images/hero-wedding.jpg"
          alt="Warmly illuminated luxury Indian wedding stage"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(27,28,27,0.72) 0%, rgba(27,28,27,0.78) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-5 text-center sm:px-8">
        <p className="text-[11px] font-medium tracking-[0.32em] text-antique-gold-light uppercase">
          Let&apos;s Celebrate Together
        </p>
        <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-soft-white sm:text-5xl lg:text-[3.75rem]">
          Let&apos;s Create Something
          <span className="mt-1 block italic font-normal text-soft-white/95">
            Beautiful Together
          </span>
        </h2>
        <div className="mx-auto mt-7 h-px w-14 bg-antique-gold" />
        <p className="mx-auto mt-7 max-w-lg text-sm font-light leading-[1.85] text-soft-white/85 sm:text-base">
          Tell us about your upcoming celebration and let&apos;s start planning
          the moments that matter.
        </p>
        <div className="mt-10">
          <Link
            href="#contact"
            className="inline-flex items-center justify-center bg-antique-gold px-10 py-4 text-[11px] font-medium tracking-[0.24em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            Plan Your Event
          </Link>
        </div>
      </div>
    </section>
  );
}
