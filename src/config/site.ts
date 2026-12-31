/**
 * Simharchana Events — Central Site & Contact Configuration
 *
 * Update the empty fields below once the client confirms their official
 * contact details, social media handles, and enquiry submission backend.
 *
 * While a field is left blank (""), the website automatically hides any
 * dependent contact link or button so visitors never encounter broken
 * or placeholder links.
 */

export const siteConfig = {
  name: "Simharchana Events",
  domain: "https://simharchanaevents.com",
  tagline: "Craft memories, capture celebration moments, and inspire lives.",
  heroHeading: "Turning Celebrations Into Unforgettable Memories",
  heroDescription:
    "From weddings and traditional ceremonies to musical nights and corporate events, Simharchana Events brings your special moments to life.",

  /**
   * Contact Information — leave empty ("") until confirmed by the client.
   */
  contact: {
    /** Display phone number, e.g. "+91 98765 43210" */
    phoneDisplay: "+91 98480 35587",
    /** Digits only with country code for tel: links, e.g. "+919876543210" */
    phoneHref: "+919848035587",
    /** Digits only with country code (no + or spaces) for WhatsApp, e.g. "919876543210" */
    whatsappNumber: "919848035587",
    /** Official email address, e.g. "hello@simharchanaevents.com" */
    email: "",
    /** Official business address or service region */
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
   * Set to a working POST endpoint URL (for example a Next.js API route,
   * Formspree endpoint, or CRM webhook) to enable live submissions.
   * While empty, the enquiry form clearly notifies visitors that online
   * submission needs to be connected rather than showing a fake confirmation.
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

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
] as const;
