import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export function About() {
  return (
    <section id="about" className="bg-ivory py-24 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Editorial Image Composition */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg pb-12 pr-8 sm:pb-16 sm:pr-14">
              <div className="relative aspect-[4/5] overflow-hidden border border-hairline bg-cream">
                <Image
                  src="/images/green-gold-ceremony.jpeg"
                  alt="Emerald and gold traditional Indian ceremony stage with brass elephants and floral rangoli"
                  fill
                  sizes="(max-width: 1024px) 90vw, 42vw"
                  className="object-cover"
                />
              </div>

              <div className="absolute bottom-0 right-0 w-[46%] overflow-hidden border-4 border-ivory bg-cream shadow-[0_18px_40px_-22px_rgba(27,28,27,0.35)]">
                <div className="relative aspect-square">
                  <Image
                    src="/images/haldi-flower-shower.jpeg"
                    alt="Warm family celebration surrounded by fresh marigold flowers"
                    fill
                    sizes="(max-width: 1024px) 42vw, 20vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Copy */}
          <div className="lg:col-span-6">
            <p className="editorial-label">The Art of Celebration</p>
            <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-charcoal sm:text-5xl lg:text-[3.4rem]">
              Every Occasion Deserves
              <span className="mt-1 block italic font-normal text-charcoal/90">
                a Beautiful Story
              </span>
            </h2>
            <div className="editorial-divider mt-7" />

            <div className="mt-8 space-y-5 text-[15px] font-light leading-[1.9] text-warm-grey sm:text-base">
              <p>
                At {siteConfig.name}, we believe every celebration is personal.
                From traditional ceremonies to lively gatherings, we help bring
                your ideas together to create moments you and your loved ones
                will remember.
              </p>
              <p>
                Through thoughtful planning, understated creativity, and
                careful attention to detail, we shape stages, floral styling,
                lighting, and special arrangements around the tone and meaning
                of your occasion.
              </p>
            </div>

            <div className="mt-10">
              <Link
                href="#services"
                className="inline-flex items-center justify-center border border-charcoal px-8 py-3.5 text-[11px] font-medium tracking-[0.22em] text-charcoal uppercase transition-colors hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
              >
                Discover Our Services
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
