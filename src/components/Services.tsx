"use client";

import {
  ArrowRight,
  Award,
  Briefcase,
  Cake,
  Car,
  Crown,
  Disc3,
  DoorOpen,
  Flower2,
  Gem,
  Heart,
  Mic,
  Music,
  PartyPopper,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  celebrationServices,
  specialArrangements,
  type EventService,
} from "@/data/services";

function ServiceIcon({ name }: { name: EventService["icon"] }) {
  const cls = "h-5 w-5 text-gold-300";
  switch (name) {
    case "music":
      return <Music className={cls} />;
    case "heart":
      return <Heart className={cls} />;
    case "crown":
      return <Crown className={cls} />;
    case "sun":
      return <Sun className={cls} />;
    case "cake":
      return <Cake className={cls} />;
    case "award":
      return <Award className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "flower":
      return <Flower2 className={cls} />;
    case "gem":
      return <Gem className={cls} />;
    case "briefcase":
      return <Briefcase className={cls} />;
    case "party":
      return <PartyPopper className={cls} />;
    case "mic":
      return <Mic className={cls} />;
    case "carriage":
      return <Crown className={cls} />;
    case "car":
      return <Car className={cls} />;
    case "door":
      return <DoorOpen className={cls} />;
    case "disc":
      return <Disc3 className={cls} />;
  }
}

interface ServicesProps {
  onEnquire: (serviceName: string) => void;
}

export function Services({ onEnquire }: ServicesProps) {
  return (
    <section
      id="services"
      className="relative border-y border-gold-500/15 bg-navy-900 py-20 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/50 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase sm:text-sm">
            Our Services
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-ivory-50 sm:text-4xl lg:text-5xl">
            Every Occasion, Thoughtfully Styled
          </h2>
          <div className="gold-divider mt-5">
            <span className="h-2 w-2 rotate-45 bg-gold-400" />
          </div>
          <p className="mt-5 text-base leading-relaxed text-ivory-200 sm:text-lg">
            Explore our celebration planning and special event arrangements,
            designed to honour tradition while welcoming modern flair.
          </p>
        </div>

        {/* Celebrations and Events */}
        <div className="mt-16">
          <div className="mb-8 flex flex-col items-start justify-between gap-2 border-b border-gold-500/20 pb-4 sm:flex-row sm:items-end">
            <h3 className="font-serif text-2xl font-semibold text-gold-300 sm:text-3xl">
              Celebrations &amp; Events
            </h3>
            <p className="text-sm text-ivory-300">
              Weddings, traditional rituals, milestones &amp; live evenings
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {celebrationServices.map((service) => (
              <article
                key={service.id}
                className="royal-card group flex flex-col rounded-2xl p-6"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-gold-400/30 bg-gradient-to-br from-maroon-800/70 to-navy-800 transition-colors group-hover:border-gold-300">
                  <ServiceIcon name={service.icon} />
                </div>
                <h4 className="font-serif text-lg font-semibold text-ivory-50">
                  {service.name}
                </h4>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ivory-300">
                  {service.description}
                </p>
                <button
                  type="button"
                  onClick={() => onEnquire(service.name)}
                  className="mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold text-gold-300 transition-colors hover:text-gold-400 focus:outline-none focus-visible:underline"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </article>
            ))}
          </div>
        </div>

        {/* Special Event Arrangements */}
        <div className="mt-20">
          <div className="mb-8 flex flex-col items-start justify-between gap-2 border-b border-gold-500/20 pb-4 sm:flex-row sm:items-end">
            <h3 className="font-serif text-2xl font-semibold text-gold-300 sm:text-3xl">
              Special Event Arrangements
            </h3>
            <p className="text-sm text-ivory-300">
              Signature entries, classic arrivals &amp; celebration floors
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {specialArrangements.map((service) => (
              <article
                key={service.id}
                className="royal-card group relative flex flex-col overflow-hidden rounded-2xl p-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-maroon-700/20 blur-2xl"
                />
                <div className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-gold-400/40 bg-gradient-to-br from-gold-600/30 to-maroon-800/70 transition-colors group-hover:border-gold-300">
                  <ServiceIcon name={service.icon} />
                </div>
                <h4 className="relative font-serif text-lg font-semibold text-ivory-50">
                  {service.name}
                </h4>
                <p className="relative mt-2.5 flex-1 text-sm leading-relaxed text-ivory-300">
                  {service.description}
                </p>
                <button
                  type="button"
                  onClick={() => onEnquire(service.name)}
                  className="relative mt-6 inline-flex items-center gap-2 self-start rounded-full border border-gold-400/40 px-4 py-2 text-xs font-semibold tracking-wide text-gold-300 uppercase transition-all hover:border-gold-300 hover:bg-gold-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
