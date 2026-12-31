import Image from "next/image";

interface Leader {
  name: string;
  role: string;
  image: string;
  alt: string;
}

const leaders: Leader[] = [
  {
    name: "Simpson VA",
    role: "Managing Partner",
    image: "/images/simpson-va.jpg",
    alt: "Simpson VA, Managing Partner at Simharchana Events",
  },
  {
    name: "Archana Kudiganti",
    role: "Managing Partner",
    image: "/images/archana-kudiganti.jpg",
    alt: "Archana Kudiganti, Managing Partner at Simharchana Events",
  },
];

export function Leadership() {
  return (
    <section
      id="leadership"
      className="border-t border-hairline bg-ivory py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label">Leadership</p>
          <h2 className="mt-4 font-serif text-4xl font-normal leading-[1.12] text-charcoal sm:text-5xl">
            Meet Our{" "}
            <span className="italic font-normal text-charcoal/90">
              Leadership
            </span>
          </h2>
          <div className="editorial-divider mx-auto mt-6" />
        </div>

        <div className="mx-auto mt-14 flex max-w-4xl flex-wrap justify-center gap-10">
          {leaders.map((leader) => (
            <article
              key={leader.name}
              className="group w-full max-w-sm border border-hairline bg-cream transition-colors duration-300 hover:border-antique-gold"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-cream">
                <Image
                  src={leader.image}
                  alt={leader.alt}
                  fill
                  sizes="(max-width: 640px) 92vw, 384px"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="border-t border-hairline bg-ivory px-6 py-6 text-center">
                <h3 className="font-serif text-3xl font-medium tracking-[0.02em] text-charcoal">
                  {leader.name}
                </h3>
                <div className="mx-auto my-3 h-px w-10 bg-antique-gold" />
                <p className="text-[11px] font-medium tracking-[0.24em] text-antique-gold-dark uppercase">
                  {leader.role}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
