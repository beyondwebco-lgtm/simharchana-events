import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domain),
  title: {
    default: "Simharchana Events | Creating Celebrations Worth Remembering",
    template: "%s | Simharchana Events",
  },
  description:
    "From intimate traditions to grand celebrations, Simharchana Events plans weddings, Haldi, Sangeet, Sashti Poorthi, Half Saree, Dhoti functions, birthdays, corporate events, musical nights, and grand entries.",
  keywords: [
    "Simharchana Events",
    "wedding and event planning",
    "Indian weddings",
    "Sangeet",
    "Haldi functions",
    "Sashti Poorthi celebrations",
    "Half Saree functions",
    "Dhoti functions",
    "birthday celebrations",
    "retirement functions",
    "corporate events",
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
    title: "Simharchana Events | Creating Celebrations Worth Remembering",
    description:
      "From intimate traditions to grand celebrations, we bring your special moments to life with thoughtful planning and memorable details.",
    url: siteConfig.domain,
    siteName: siteConfig.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/hero-wedding.jpg",
        width: 1200,
        height: 675,
        alt: "Simharchana Events — Luxury Indian Wedding and Celebration Planning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Simharchana Events | Creating Celebrations Worth Remembering",
    description:
      "From intimate traditions to grand celebrations, we bring your special moments to life with thoughtful planning and memorable details.",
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
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body className="min-h-screen bg-ivory text-charcoal antialiased">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
