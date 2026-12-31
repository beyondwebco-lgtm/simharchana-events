import { howItWorksSteps } from "@/data/services";

export function HowItWorks() {
  return (
    <section className="border-t border-hairline bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label">The Process</p>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.14] text-charcoal sm:text-5xl">
            Your Celebration,
            <span className="mt-1 block italic font-normal text-charcoal/90">
              Made Simple
            </span>
          </h2>
          <div className="editorial-divider mx-auto mt-7" />
        </div>

        <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-10">
          {howItWorksSteps.map((item) => (
            <div key={item.step} className="flex flex-col items-center text-center">
              <span className="font-serif text-5xl font-light text-antique-gold">
                {item.step}
              </span>
              <div className="my-5 h-px w-12 bg-antique-gold/65" />
              <h3 className="font-serif text-2xl font-medium text-charcoal">
                {item.title}
              </h3>
              <p className="mt-3 max-w-[260px] text-sm font-light leading-[1.8] text-warm-grey">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
