/**
 * Simharchana Events — Central Site & Contact Configuration
 *
 * Update the fields below whenever official contact details, social media
 * handles, or the enquiry submission backend change.
 *
 * While a field is left blank (""), dependent contact links or buttons
 * are automatically hidden so visitors never encounter broken links.
 */

export const siteConfig = {
  name: "Simharchana Events",
  domain: "https://simharchanaevents.com",
  tagline: "Craft memories, capture celebration moments, and inspire lives.",
  heroLabel: "SIMHARCHANA EVENTS",
  heroDescription:
    "From intimate traditions to grand celebrations, we bring your special moments to life with thoughtful planning and memorable details.",

  /**
   * Contact Information — leave empty ("") until confirmed by the client.
   */
  contact: {
    phoneDisplay: "+91 99593 57190",
    phoneHref: "+919959357190",
    whatsappNumber: "919848035587",
    email: "",
    address: "",
  },

  /**
   * Social Media Links — leave empty ("") until confirmed by the client.
   */
  social: {
    instagram: "",
    facebook: "",
    youtube: "",
  },

  /**
   * Enquiry Form Backend
   * Set to a working POST endpoint URL (for example a Formspree endpoint,
   * API route, or webhook) to enable live submissions. While empty, the
   * form clearly indicates it needs to be connected rather than displaying
   * a misleading success message.
   */
  enquiryEndpoint: "",
} as const;

export const hasPhone = Boolean(siteConfig.contact.phoneHref.trim());
export const hasWhatsApp = Boolean(siteConfig.contact.whatsappNumber.trim());
export const hasEmail = Boolean(siteConfig.contact.email.trim());
export const hasAddress = Boolean(siteConfig.contact.address.trim());
export const hasAnyContact = hasPhone || hasWhatsApp || hasEmail || hasAddress;

export const socialLinks = [
  { label: "Instagram", href: siteConfig.social.instagram },
  { label: "Facebook", href: siteConfig.social.facebook },
  { label: "YouTube", href: siteConfig.social.youtube },
].filter((item) => Boolean(item.href.trim()));

export const hasEnquiryEndpoint = Boolean(siteConfig.enquiryEndpoint.trim());

export const serviceLocations = [
  "Guntur",
  "Nandyal",
  "Vijayawada",
  "Chittoor",
  "Bengaluru",
] as const;

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Events", href: "/events" },
  { label: "Contact", href: "/#contact" },
] as const;
