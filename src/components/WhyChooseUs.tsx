import { Compass, Eye, Layers, Lightbulb } from "lucide-react";
import { whyChooseUsValues } from "@/data/services";

function ValueIcon({
  name,
}: {
  name: (typeof whyChooseUsValues)[number]["icon"];
}) {
  const cls = "h-6 w-6 text-gold-300";
  switch (name) {
    case "compass":
      return <Compass className={cls} />;
    case "lightbulb":
      return <Lightbulb className={cls} />;
    case "eye":
      return <Eye className={cls} />;
    case "layers":
      return <Layers className={cls} />;
  }
}

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-maroon-800/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase sm:text-sm">
            Why Choose Us
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-ivory-50 sm:text-4xl">
            Values That Guide Every Celebration
          </h2>
          <div className="gold-divider mt-5">
            <span className="h-2 w-2 rotate-45 bg-gold-400" />
          </div>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseUsValues.map((value) => (
            <div
              key={value.title}
              className="royal-card flex flex-col items-start rounded-2xl p-7"
            >
              <div className="mb-5 flex h-13 w-13 items-center justify-center rounded-full border border-gold-400/35 bg-navy-800/90 shadow-inner">
                <ValueIcon name={value.icon} />
              </div>
              <h3 className="font-serif text-lg font-semibold leading-snug text-ivory-50">
                {value.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory-300">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
