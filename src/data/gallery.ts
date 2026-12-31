export type GalleryCategory =
  | "All"
  | "Weddings"
  | "Traditional Functions"
  | "Birthdays"
  | "Musical Events"
  | "Special Arrangements";

export const galleryCategories: GalleryCategory[] = [
  "All",
  "Weddings",
  "Traditional Functions",
  "Birthdays",
  "Musical Events",
  "Special Arrangements",
];

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: Exclude<GalleryCategory, "All">;
  isPlaceholder?: boolean;
}

export const galleryItems: GalleryItem[] = [
  {
    id: "grand-smoke-entry",
    src: "/images/smoke-wedding-entry.jpeg",
    alt: "Couple making a grand wedding entry amidst low fog and sparklers",
    title: "Grand Sparkler & Fog Entry",
    category: "Weddings",
  },
  {
    id: "wedding-procession",
    src: "/images/wedding-procession.jpeg",
    alt: "Traditional wedding procession with cultural dancers and palanquin",
    title: "Traditional Wedding Procession",
    category: "Weddings",
  },
  {
    id: "ritual-over-rangoli",
    src: "/images/ritual-rangoli.jpeg",
    alt: "Wedding couple performing a traditional ritual over a colourful floral rangoli",
    title: "Sacred Rangoli Ceremony",
    category: "Weddings",
  },
  {
    id: "night-walkway",
    src: "/images/night-walkway.jpeg",
    alt: "Illuminated red carpet walkway lined with glowing balloons at night",
    title: "Illuminated Reception Walkway",
    category: "Weddings",
  },
  {
    id: "green-gold-stage",
    src: "/images/green-gold-ceremony.jpeg",
    alt: "Green and gold traditional ceremony stage with floral rangoli and brass elephants",
    title: "Emerald & Gold Ceremony Stage",
    category: "Traditional Functions",
  },
  {
    id: "haldi-shower",
    src: "/images/haldi-flower-shower.jpeg",
    alt: "Joyful family gathering during a vibrant marigold Haldi ceremony",
    title: "Joyful Haldi Celebration",
    category: "Traditional Functions",
  },
  {
    id: "floral-throne",
    src: "/images/floral-throne.jpeg",
    alt: "Ornate golden ceremonial throne framed by a circular yellow floral arch",
    title: "Golden Floral Ritual Throne",
    category: "Traditional Functions",
  },
  {
    id: "rangoli-ceremony",
    src: "/images/rangoli-ceremony.jpeg",
    alt: "Colorful marigold backdrop and intricate floral rangoli for traditional functions",
    title: "Marigold & Lotus Ritual Setup",
    category: "Traditional Functions",
  },
  {
    id: "haldi-stage",
    src: "/images/haldi-stage.jpeg",
    alt: "Bright yellow and pink draped Haldi ceremony stage with floral lotus backdrop",
    title: "Vibrant Lotus Haldi Stage",
    category: "Traditional Functions",
  },
  {
    id: "ritual-stage",
    src: "/images/ritual-stage.jpeg",
    alt: "Yellow and gold evening canopy stage decorated with floral strings",
    title: "Golden Evening Ritual Canopy",
    category: "Traditional Functions",
  },
  {
    id: "birthday-celebration-placeholder",
    src: "/images/birthday-setup.jpg",
    alt: "Placeholder birthday setup with deep navy and gold balloon arch and cake pedestal",
    title: "Royal Navy & Gold Birthday Setup",
    category: "Birthdays",
    isPlaceholder: true,
  },
  {
    id: "musical-night",
    src: "/images/musical-night.jpeg",
    alt: "Live singers and musicians performing on stage with LED backdrop",
    title: "Live Musical Orchestra Night",
    category: "Musical Events",
  },
  {
    id: "cultural-dhol-stage",
    src: "/images/cultural-dhol-stage.jpeg",
    alt: "Traditional performer with dhol on a yellow marigold floral stage",
    title: "Festive Cultural Performance",
    category: "Musical Events",
  },
  {
    id: "golden-procession",
    src: "/images/golden-procession.jpeg",
    alt: "Grand golden procession throne carried by attendants with celebratory flares",
    title: "Royal Procession Throne Entry",
    category: "Special Arrangements",
  },
  {
    id: "royal-throne",
    src: "/images/royal-throne.jpeg",
    alt: "Carved red and gold elephant ceremonial throne arrangement",
    title: "Carved Royal Elephant Throne",
    category: "Special Arrangements",
  },
  {
    id: "palanquin-detail",
    src: "/images/palanquin.jpeg",
    alt: "Ornate golden ceremonial palanquin with red velvet seating",
    title: "Golden Ceremonial Palanquin",
    category: "Special Arrangements",
  },
  {
    id: "night-swan-palanquin",
    src: "/images/night-swan-palanquin.jpeg",
    alt: "Swan-themed floral palanquin prepared for a nighttime grand entry",
    title: "Evening Swan Palanquin Entry",
    category: "Special Arrangements",
  },
  {
    id: "vintage-car-placeholder",
    src: "/images/vintage-car.jpg",
    alt: "Placeholder ivory and gold vintage car decorated with fresh wedding garlands",
    title: "Classic Floral Vintage Car",
    category: "Special Arrangements",
    isPlaceholder: true,
  },
];
