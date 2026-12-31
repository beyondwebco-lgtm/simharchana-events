import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";

export function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-navy-950 py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-maroon-800/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-10 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-xl">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-7 overflow-hidden rounded-2xl border border-gold-500/30 bg-navy-900 shadow-2xl shadow-black/50">
                  <div className="relative aspect-[4/5]">
                    <Image
                      src="/images/green-gold-ceremony.jpeg"
                      alt="Emerald and gold traditional Indian ceremony stage with floral rangoli"
                      fill
                      sizes="(max-width: 1024px) 60vw, 30vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="col-span-5 flex flex-col justify-between gap-4">
                  <div className="overflow-hidden rounded-2xl border border-gold-500/25 bg-navy-900 shadow-xl shadow-black/40">
                    <div className="relative aspect-square">
                      <Image
                        src="/images/haldi-flower-shower.jpeg"
                        alt="Vibrant Haldi celebration surrounded by marigold flowers"
                        fill
                        sizes="(max-width: 1024px) 40vw, 20vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-gold-400/35 bg-gradient-to-br from-navy-800 to-maroon-900/70 p-4 text-center shadow-xl">
                    <div className="relative mb-2 h-16 w-16 overflow-hidden rounded-full border border-gold-400/60 bg-ivory-50">
                      <Image
                        src="/images/logo.jpeg"
                        alt={`${siteConfig.name} emblem`}
                        fill
                        sizes="64px"
                        className="object-contain p-0.5"
                      />
                    </div>
                    <p className="font-serif text-xs font-semibold tracking-wider text-gold-300 uppercase">
                      Tradition &amp; Grandeur
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase sm:text-sm">
              About Us
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-ivory-50 sm:text-4xl">
              Crafting Celebrations Filled With Warmth, Colour &amp; Grace
            </h2>
            <div className="mt-5 h-0.5 w-20 bg-gradient-to-r from-gold-400 to-maroon-700" />

            <div className="mt-6 space-y-5 text-base leading-relaxed text-ivory-200 sm:text-lg">
              <p>
                <strong className="font-semibold text-gold-300">
                  {siteConfig.name}
                </strong>{" "}
                is dedicated to helping families, couples, and organisations
                celebrate life&apos;s meaningful occasions with creativity,
                care, and thoughtful attention to detail.
              </p>
              <p>
                Whether you are welcoming guests to a sacred traditional
                ceremony, a vibrant wedding festivity, a joyful milestone
                gathering, or an energetic musical evening, we shape every stage,
                floral arrangement, lighting detail, and grand entry around your
                celebration&apos;s unique spirit.
              </p>
              <p className="font-serif text-sm italic text-gold-300/90 sm:text-base">
                &ldquo;{siteConfig.tagline}&rdquo;
              </p>
            </div>

            <div className="mt-8">
              <Link
                href="#services"
                className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 px-6 py-3 text-sm font-semibold text-gold-300 transition-all hover:border-gold-300 hover:bg-gold-500/10"
              >
                <span>View Our Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
