"use client";

import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { serviceLocations } from "@/config/site";
import {
  celebrationServices,
  specialArrangements,
  type EventService,
} from "@/data/services";

interface ServicesProps {
  onEnquire: (serviceName: string) => void;
}

function ServiceCard({
  service,
  onEnquire,
}: {
  service: EventService;
  onEnquire: (serviceName: string) => void;
}) {
  return (
    <article className="group flex flex-col border border-hairline bg-ivory transition-colors duration-300 hover:border-antique-gold/75">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
        <Image
          src={service.image}
          alt={service.alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {service.isIllustrative && (
          <span className="absolute left-3 top-3 bg-obsidian/75 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-soft-white uppercase backdrop-blur-sm">
            Illustrative
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h4 className="font-serif text-[1.5rem] font-medium leading-tight text-charcoal">
          {service.name}
        </h4>
        <div className="my-3.5 h-px w-8 bg-antique-gold/70 transition-all duration-300 group-hover:w-14" />
        <p className="flex-1 text-[13.5px] font-light leading-[1.75] text-warm-grey">
          {service.description}
        </p>
        <button
          type="button"
          onClick={() => onEnquire(service.name)}
          className="mt-6 inline-flex items-center gap-2 self-start border-b border-antique-gold/70 pb-1 text-[11px] font-medium tracking-[0.2em] text-charcoal uppercase transition-colors hover:border-charcoal hover:text-antique-gold-dark focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
        >
          <span>Enquire About This</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.6}
          />
        </button>
      </div>
    </article>
  );
}

export function Services({ onEnquire }: ServicesProps) {
  return (
    <section
      id="services"
      className="border-t border-hairline bg-cream py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label">Celebrate Your Way</p>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-charcoal sm:text-5xl lg:text-[3.4rem]">
            Thoughtfully Planned,
            <span className="mt-1 block italic font-normal text-charcoal/90">
              Beautifully Celebrated
            </span>
          </h2>
          <div className="editorial-divider mx-auto mt-7" />
          <p className="mt-6 text-sm font-light leading-[1.85] text-warm-grey sm:text-base">
            Explore celebrations and special arrangements designed around your
            occasion.
          </p>
        </div>

        {/* Celebrations & Events */}
        <div className="mt-20">
          <div className="mb-10 flex flex-col items-start justify-between gap-2 border-b border-hairline pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">Category I</p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                Celebrations &amp; Events
              </h3>
            </div>
            <p className="text-xs font-light tracking-[0.12em] text-warm-grey uppercase">
              {celebrationServices.length} Services
            </p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {celebrationServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onEnquire={onEnquire}
              />
            ))}
          </div>
        </div>

        {/* Special Arrangements */}
        <div className="mt-24">
          <div className="mb-10 flex flex-col items-start justify-between gap-2 border-b border-hairline pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="editorial-label">Category II</p>
              <h3 className="mt-2 font-serif text-3xl font-normal text-charcoal sm:text-4xl">
                Special Arrangements
              </h3>
            </div>
            <p className="text-xs font-light tracking-[0.12em] text-warm-grey uppercase">
              {specialArrangements.length} Signature Experiences
            </p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {specialArrangements.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onEnquire={onEnquire}
              />
            ))}
          </div>
        </div>

        {/* Service Locations */}
        <div className="mt-20 border-t border-hairline pt-12 text-center">
          <p className="editorial-label inline-flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-antique-gold" strokeWidth={1.6} />
            <span>Service Locations</span>
          </p>
          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-serif text-2xl font-normal text-charcoal sm:text-3xl">
            {serviceLocations.map((city, idx) => (
              <span key={city} className="inline-flex items-center gap-5">
                <span>{city}</span>
                {idx < serviceLocations.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-antique-gold"
                  />
                )}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
