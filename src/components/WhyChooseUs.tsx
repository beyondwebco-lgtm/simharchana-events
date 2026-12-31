import { whyChooseUsValues } from "@/data/services";

export function WhyChooseUs() {
  return (
    <section className="border-y border-hairline bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label">The Simharchana Approach</p>
          <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.14] text-charcoal sm:text-5xl">
            Thoughtful Details.
            <span className="mt-1 block italic font-normal text-charcoal/90">
              Memorable Celebrations.
            </span>
          </h2>
          <div className="editorial-divider mx-auto mt-7" />
        </div>

        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
          {whyChooseUsValues.map((item) => (
            <div
              key={item.number}
              className="flex flex-col border-t border-antique-gold/55 pt-7"
            >
              <span className="font-serif text-3xl font-light italic text-antique-gold-dark">
                {item.number}
              </span>
              <h3 className="mt-4 font-serif text-2xl font-medium leading-snug text-charcoal">
                {item.title}
              </h3>
              <p className="mt-3 text-sm font-light leading-[1.8] text-warm-grey">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
