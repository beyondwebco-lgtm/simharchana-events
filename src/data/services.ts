export type ServiceCategory = "celebrations" | "arrangements";

export interface EventService {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  icon:
    | "music"
    | "heart"
    | "crown"
    | "sun"
    | "cake"
    | "award"
    | "sparkles"
    | "flower"
    | "gem"
    | "briefcase"
    | "party"
    | "mic"
    | "carriage"
    | "car"
    | "door"
    | "disc";
}

export const celebrationServices: EventService[] = [
  {
    id: "sangeet",
    name: "Sangeet",
    category: "celebrations",
    description:
      "Lively musical evenings with stage lighting, sound arrangements, and celebratory decor designed for family performances and dancing.",
    icon: "music",
  },
  {
    id: "pre-wedding-events",
    name: "Pre-Wedding Events",
    category: "celebrations",
    description:
      "Thoughtfully styled engagements, bridal showers, and pre-wedding gatherings tailored to reflect the couple's story and traditions.",
    icon: "heart",
  },
  {
    id: "marriage-events",
    name: "Marriage Events",
    category: "celebrations",
    description:
      "Complete wedding decor, mandap styling, ceremonial seating, and coordination crafted for timeless Indian marriage celebrations.",
    icon: "crown",
  },
  {
    id: "haldi-functions",
    name: "Haldi Functions",
    category: "celebrations",
    description:
      "Vibrant marigold backdrops, floral arrangements, brass urulis, and joyful setups that frame every colourful Haldi moment.",
    icon: "sun",
  },
  {
    id: "birthday-celebrations",
    name: "Birthday Celebrations",
    category: "celebrations",
    description:
      "Creative themes, elegant balloon and floral installations, and warm lighting for memorable milestone and family birthdays.",
    icon: "cake",
  },
  {
    id: "retirement-functions",
    name: "Retirement Functions",
    category: "celebrations",
    description:
      "Dignified and heartfelt celebrations honouring cherished careers with tasteful stage styling, seating, and warm hospitality.",
    icon: "award",
  },
  {
    id: "sashti-poorthi",
    name: "Sashti Poorthi Celebrations",
    category: "celebrations",
    description:
      "Traditional floral setups, sacred ritual stages, and serene decor honouring sixty wonderful years of life and togetherness.",
    icon: "sparkles",
  },
  {
    id: "half-saree-functions",
    name: "Half Saree Functions",
    category: "celebrations",
    description:
      "Graceful South Indian ceremonial backdrops, fresh flower garlands, and festive entrance decor for Langa Voni celebrations.",
    icon: "flower",
  },
  {
    id: "dhoti-functions",
    name: "Dhoti Functions",
    category: "celebrations",
    description:
      "Classic traditional stage styling, marigold installations, and welcoming family seating for joyous Dhoti ceremonies.",
    icon: "gem",
  },
  {
    id: "corporate-events",
    name: "Corporate Events",
    category: "celebrations",
    description:
      "Polished stage design, lighting, audio arrangements, and venue styling suited for conferences, launches, and company gatherings.",
    icon: "briefcase",
  },
  {
    id: "bachelor-parties",
    name: "Bachelor Parties",
    category: "celebrations",
    description:
      "Energetic lighting, themed party setups, music, and stylish ambiance curated for unforgettable nights with close friends.",
    icon: "party",
  },
  {
    id: "musical-events",
    name: "Musical Events",
    category: "celebrations",
    description:
      "Live concert staging, microphone and sound coordination, and dynamic spotlights built for singers, orchestras, and cultural shows.",
    icon: "mic",
  },
];

export const specialArrangements: EventService[] = [
  {
    id: "buggy-arrangements",
    name: "Buggy Arrangements",
    category: "arrangements",
    description:
      "Royal decorated buggies and ceremonial seating designed to turn bridal, groom, and family arrivals into captivating moments.",
    icon: "carriage",
  },
  {
    id: "vintage-cars",
    name: "Vintage Cars",
    category: "arrangements",
    description:
      "Classic vintage car arrangements adorned with fresh floral accents for an unmistakably timeless wedding arrival.",
    icon: "car",
  },
  {
    id: "grand-entries",
    name: "Grand Entries",
    category: "arrangements",
    description:
      "Statement procession entries featuring floral walkways, cold pyros, low-fog effects, palanquins, and ceremonial thrones.",
    icon: "door",
  },
  {
    id: "dance-floor-arrangements",
    name: "Dance Floor Arrangements",
    category: "arrangements",
    description:
      "Illuminated dance floors paired with festive lighting and music setups to keep celebrations lively well into the night.",
    icon: "disc",
  },
];

export const allServices: EventService[] = [
  ...celebrationServices,
  ...specialArrangements,
];

export const whyChooseUsValues = [
  {
    title: "Personalised event planning",
    description:
      "Every occasion is shaped around your family traditions, preferences, and vision rather than a one-size-fits-all template.",
    icon: "compass" as const,
  },
  {
    title: "Creative celebration ideas",
    description:
      "Fresh themes, vibrant floral styling, and engaging entry concepts that give each ceremony its own distinctive character.",
    icon: "lightbulb" as const,
  },
  {
    title: "Attention to detail",
    description:
      "Thoughtful care across stage composition, lighting, seating, and finishing touches so your celebration feels cohesive and refined.",
    icon: "eye" as const,
  },
  {
    title: "Arrangements for traditional and modern events",
    description:
      "From sacred rituals and family ceremonies to musical nights and contemporary parties, setups honor both heritage and modern style.",
    icon: "layers" as const,
  },
];

export const howItWorksSteps = [
  {
    step: "01",
    title: "Share Your Event Details",
    description:
      "Tell us about your occasion, preferred date, venue, and the services you are exploring.",
  },
  {
    step: "02",
    title: "Discuss Your Ideas",
    description:
      "We talk through your vision, themes, cultural rituals, and special arrangements that matter most to you.",
  },
  {
    step: "03",
    title: "Plan the Arrangements",
    description:
      "Together we finalize the stage styling, decor concepts, lighting, and entry details tailored for your celebration.",
  },
  {
    step: "04",
    title: "Celebrate Your Special Day",
    description:
      "Enjoy the moment with your loved ones while every thoughtfully prepared element comes together on stage.",
  },
];
