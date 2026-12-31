import { howItWorksSteps } from "@/data/services";

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.26em] text-gold-400 uppercase sm:text-sm">
            How It Works
          </p>
          <h2 className="mt-3 font-serif text-3xl font-bold text-ivory-50 sm:text-4xl">
            From First Idea to Celebration Day
          </h2>
          <div className="gold-divider mt-5">
            <span className="h-2 w-2 rotate-45 bg-gold-400" />
          </div>
        </div>

        <div className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-10 right-10 top-8 hidden h-px bg-gradient-to-r from-gold-500/10 via-gold-400/50 to-gold-500/10 lg:block"
          />

          {howItWorksSteps.map((item) => (
            <div
              key={item.step}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-400/70 bg-gradient-to-br from-navy-800 to-maroon-900 font-serif text-xl font-bold text-gold-300 shadow-lg shadow-gold-500/15">
                {item.step}
              </div>
              <h3 className="mt-6 font-serif text-lg font-semibold text-ivory-50">
                {item.title}
              </h3>
              <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-ivory-300">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
