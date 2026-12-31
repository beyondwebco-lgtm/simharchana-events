import type { Metadata } from "next";
import { Cinzel, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cinzel",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domain),
  title: {
    default: "Simharchana Events | Weddings, Traditional Ceremonies & Celebrations",
    template: "%s | Simharchana Events",
  },
  description:
    "Simharchana Events brings weddings, Haldi, Sangeet, Sashti Poorthi, Half Saree, Dhoti functions, birthdays, corporate events, musical nights, and grand entries to life.",
  keywords: [
    "Simharchana Events",
    "event planning",
    "Indian weddings",
    "Sangeet",
    "Haldi functions",
    "Sashti Poorthi celebrations",
    "Half Saree functions",
    "Dhoti functions",
    "musical events",
    "buggy arrangements",
    "vintage cars",
    "grand entries",
    "dance floor arrangements",
  ],
  alternates: {
    canonical: siteConfig.domain,
  },
  openGraph: {
    title: "Simharchana Events | Turning Celebrations Into Unforgettable Memories",
    description:
      "From weddings and traditional ceremonies to musical nights and corporate events, Simharchana Events brings your special moments to life.",
    url: siteConfig.domain,
    siteName: siteConfig.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/hero-wedding.jpg",
        width: 1200,
        height: 675,
        alt: "Simharchana Events — Royal Indian Wedding & Celebration Decor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Simharchana Events | Turning Celebrations Into Unforgettable Memories",
    description:
      "Craft memories, capture celebration moments, and inspire lives.",
    images: ["/images/hero-wedding.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cinzel.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-navy-950 text-ivory-100 antialiased">
        {children}
      </body>
    </html>
  );
}
