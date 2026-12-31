import Image from "next/image";
import Link from "next/link";
import {
  hasAddress,
  hasAnyContact,
  hasEmail,
  hasPhone,
  hasWhatsApp,
  navLinks,
  siteConfig,
  socialLinks,
} from "@/config/site";
import { celebrationServices, specialArrangements } from "@/data/services";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 pt-16 pb-10 text-ivory-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-gold-500/15 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="#home" className="inline-flex items-center gap-3">
              <span className="relative h-14 w-14 overflow-hidden rounded-full border border-gold-400/70 bg-ivory-50">
                <Image
                  src="/images/logo.jpeg"
                  alt={`${siteConfig.name} logo`}
                  fill
                  sizes="56px"
                  className="object-contain p-0.5"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-serif text-lg font-bold tracking-[0.12em] text-gold-300">
                  SIMHARCHANA
                </span>
                <span className="text-xs font-semibold tracking-[0.26em] text-ivory-200">
                  EVENTS
                </span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ivory-300">
              Event planning and celebration services bringing weddings,
              traditional ceremonies, musical nights, and corporate gatherings
              to life.
            </p>
            <p className="mt-3 font-serif text-xs italic text-gold-300/90">
              &ldquo;{siteConfig.tagline}&rdquo;
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-serif text-sm font-semibold tracking-[0.18em] text-gold-300 uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-gold-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-serif text-sm font-semibold tracking-[0.18em] text-gold-300 uppercase">
              Event Services
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-sm">
              {celebrationServices.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    href="#services"
                    className="transition-colors hover:text-gold-300"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
              {specialArrangements.slice(0, 2).map((service) => (
                <li key={service.id}>
                  <Link
                    href="#services"
                    className="transition-colors hover:text-gold-300"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social (only displayed once configured) */}
          <div>
            <h3 className="font-serif text-sm font-semibold tracking-[0.18em] text-gold-300 uppercase">
              Connect
            </h3>
            {hasAnyContact ? (
              <ul className="mt-4 space-y-2.5 text-sm">
                {hasPhone && (
                  <li>
                    <a
                      href={`tel:${siteConfig.contact.phoneHref}`}
                      className="transition-colors hover:text-gold-300"
                    >
                      {siteConfig.contact.phoneDisplay ||
                        siteConfig.contact.phoneHref}
                    </a>
                  </li>
                )}
                {hasWhatsApp && (
                  <li>
                    <a
                      href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-gold-300"
                    >
                      WhatsApp
                    </a>
                  </li>
                )}
                {hasEmail && (
                  <li>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="transition-colors hover:text-gold-300"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </li>
                )}
                {hasAddress && (
                  <li className="leading-relaxed text-ivory-300">
                    {siteConfig.contact.address}
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-ivory-400">
                Contact information will be listed here once provided. Use the{" "}
                <Link
                  href="#contact"
                  className="text-gold-300 underline-offset-4 hover:underline"
                >
                  enquiry section
                </Link>{" "}
                above to reach out.
              </p>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-400 uppercase">
                  Follow Us
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-gold-500/30 px-3.5 py-1.5 text-xs font-medium text-ivory-200 transition-colors hover:border-gold-300 hover:text-gold-300"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-center text-xs text-ivory-400 sm:flex-row sm:text-left">
          <p>
            &copy; {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <p>simharchanaevents.com</p>
        </div>
      </div>
    </footer>
  );
}
