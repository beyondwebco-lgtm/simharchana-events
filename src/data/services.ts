export type ServiceCategory = "celebrations" | "arrangements";

export interface EventService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  image: string;
  alt: string;
  isIllustrative?: boolean;
}

export const celebrationServices: EventService[] = [
  {
    id: "sangeet",
    name: "Sangeet",
    category: "celebrations",
    description:
      "Joyful evenings filled with live music, family performances, warm lighting, and tasteful stage styling.",
    image: "/images/cultural-dhol-stage.jpeg",
    alt: "Festive traditional dhol performance on a floral marigold stage",
  },
  {
    id: "pre-wedding-events",
    name: "Pre-Wedding Events",
    category: "celebrations",
    description:
      "Intimate engagements and pre-wedding gatherings thoughtfully designed around your story and traditions.",
    image: "/images/night-walkway.jpeg",
    alt: "Illuminated evening walkway prepared for a pre-wedding celebration",
  },
  {
    id: "marriage-events",
    name: "Marriage Events",
    category: "celebrations",
    description:
      "Timeless wedding decor, ceremonial seating, mandap styling, and seamless coordination for your big day.",
    image: "/images/wedding-procession.jpeg",
    alt: "Traditional Indian wedding procession with ceremonial palanquin",
  },
  {
    id: "haldi-functions",
    name: "Haldi Functions",
    category: "celebrations",
    description:
      "Sunlit marigold backdrops, fresh florals, and brass details crafted for vibrant, joyful Haldi rituals.",
    image: "/images/haldi-flower-shower.jpeg",
    alt: "Joyful family Haldi celebration framed by marigold blooms",
  },
  {
    id: "birthday-celebrations",
    name: "Birthday Celebrations",
    category: "celebrations",
    description:
      "Refined themes, elegant floral and balloon styling, and warm ambiance for milestone and family birthdays.",
    image: "/images/birthday-setup.jpg",
    alt: "Illustrative birthday celebration setup with floral accents and warm lighting",
    isIllustrative: true,
  },
  {
    id: "retirement-functions",
    name: "Retirement Functions",
    category: "celebrations",
    description:
      "Graceful, heartfelt gatherings honouring cherished careers with dignified stage decor and warm hospitality.",
    image: "/images/hero-wedding.jpg",
    alt: "Illustrative elegant banquet hall with warm chandeliers and floral stage",
    isIllustrative: true,
  },
  {
    id: "sashti-poorthi",
    name: "Sashti Poorthi Celebrations",
    category: "celebrations",
    description:
      "Serene traditional setups and sacred ritual staging celebrating sixty meaningful years together.",
    image: "/images/ritual-stage.jpeg",
    alt: "Traditional golden canopy ritual stage adorned with fresh floral strings",
  },
  {
    id: "half-saree-functions",
    name: "Half Saree Functions",
    category: "celebrations",
    description:
      "Elegant South Indian ceremonial backdrops, floral garlands, and welcoming decor for Langa Voni celebrations.",
    image: "/images/green-gold-ceremony.jpeg",
    alt: "Emerald and gold traditional ceremony stage with brass elephants and rangoli",
  },
  {
    id: "dhoti-functions",
    name: "Dhoti Functions",
    category: "celebrations",
    description:
      "Classic marigold stage installations and traditional seating styled with warmth for Dhoti ceremonies.",
    image: "/images/rangoli-ceremony.jpeg",
    alt: "Colourful marigold backdrop and floral rangoli prepared for a traditional ceremony",
  },
  {
    id: "corporate-events",
    name: "Corporate Events",
    category: "celebrations",
    description:
      "Polished venue styling, stage design, and audio arrangements suited for launches, meetings, and galas.",
    image: "/images/floral-throne.jpeg",
    alt: "Cleanly styled event stage framed by a circular floral arch",
  },
  {
    id: "bachelor-parties",
    name: "Bachelor Parties",
    category: "celebrations",
    description:
      "Stylish evening setups, ambient lighting, and lively music curated for memorable nights with close friends.",
    image: "/images/ritual-rangoli.jpeg",
    alt: "Lively festive celebration surrounded by family and guests",
  },
  {
    id: "musical-events",
    name: "Musical Events",
    category: "celebrations",
    description:
      "Concert-ready staging, sound coordination, and lighting built for live singers, orchestras, and cultural shows.",
    image: "/images/musical-night.jpeg",
    alt: "Live singers and musicians performing on a lit concert stage",
  },
];

export const specialArrangements: EventService[] = [
  {
    id: "buggy-arrangements",
    name: "Buggy Arrangements",
    category: "arrangements",
    description:
      "Ornately dressed buggies and royal seating designed for graceful bridal, groom, and family processions.",
    image: "/images/golden-procession.jpeg",
    alt: "Royal golden procession throne carried during a wedding celebration",
  },
  {
    id: "vintage-cars",
    name: "Vintage Cars",
    category: "arrangements",
    description:
      "Classic vintage cars adorned with fresh floral garlands for an unmistakably timeless arrival.",
    image: "/images/vintage-car.jpg",
    alt: "Illustrative ivory vintage wedding car decorated with marigold and rose garlands",
    isIllustrative: true,
  },
  {
    id: "grand-entries",
    name: "Grand Entries",
    category: "arrangements",
    description:
      "Statement entrances pairing floral walkways, palanquins, low-fog effects, and warm celebratory sparkles.",
    image: "/images/smoke-wedding-entry.jpeg",
    alt: "Couple making a grand wedding entry amidst low fog and warm sparklers",
  },
  {
    id: "dance-floor-arrangements",
    name: "Dance Floor Arrangements",
    category: "arrangements",
    description:
      "Curated dance floors with refined lighting and sound setups that keep the celebration alive into the night.",
    image: "/images/haldi-stage.jpeg",
    alt: "Vibrant draped celebration stage with floral lotus installation",
  },
];

export const allServices: EventService[] = [
  ...celebrationServices,
  ...specialArrangements,
];

export const whyChooseUsValues = [
  {
    number: "01",
    title: "Personalised Planning",
    description: "Ideas and arrangements shaped around your occasion.",
  },
  {
    number: "02",
    title: "Creative Celebrations",
    description: "A thoughtful combination of tradition and creativity.",
  },
  {
    number: "03",
    title: "Attention to Detail",
    description:
      "Careful consideration of the elements that make an event special.",
  },
  {
    number: "04",
    title: "A Range of Occasions",
    description:
      "Support for traditional functions, weddings, and modern celebrations.",
  },
];

export const howItWorksSteps = [
  {
    step: "01",
    title: "Share Your Occasion",
    description: "Tell us about your event and what you have in mind.",
  },
  {
    step: "02",
    title: "Discuss Your Ideas",
    description:
      "Share your requirements and explore suitable arrangements.",
  },
  {
    step: "03",
    title: "Plan the Details",
    description: "Bring the elements of your celebration together.",
  },
  {
    step: "04",
    title: "Celebrate the Moment",
    description:
      "Enjoy your special occasion with the people who matter.",
  },
];
