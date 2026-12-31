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

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-obsidian pb-10 pt-20 text-soft-white/75">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-b border-soft-white/10 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="#home" className="inline-flex items-center gap-3.5">
              <span className="relative h-14 w-14 overflow-hidden rounded-full border border-antique-gold/60 bg-white">
                <Image
                  src="/images/logo.jpeg"
                  alt={`${siteConfig.name} logo`}
                  fill
                  sizes="56px"
                  className="object-contain p-0.5"
                />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-serif text-xl font-medium tracking-[0.06em] text-soft-white">
                  Simharchana
                </span>
                <span className="mt-1 text-[10px] font-medium tracking-[0.28em] text-antique-gold-light uppercase">
                  Events
                </span>
              </span>
            </Link>
            <p className="mt-5 text-[13.5px] font-light leading-[1.8] text-soft-white/65">
              Event planning and celebration services bringing weddings,
              traditional ceremonies, musical nights, and modern gatherings to
              life.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-[11px] font-medium tracking-[0.24em] text-antique-gold-light uppercase">
              Navigation
            </h3>
            <ul className="mt-5 space-y-3 text-sm font-light">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-antique-gold-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Categories */}
          <div>
            <h3 className="text-[11px] font-medium tracking-[0.24em] text-antique-gold-light uppercase">
              Services
            </h3>
            <ul className="mt-5 space-y-3 text-sm font-light">
              <li>
                <Link
                  href="/#services"
                  className="transition-colors hover:text-antique-gold-light"
                >
                  Weddings &amp; Pre-Wedding
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="transition-colors hover:text-antique-gold-light"
                >
                  Traditional Functions
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="transition-colors hover:text-antique-gold-light"
                >
                  Birthdays &amp; Milestones
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="transition-colors hover:text-antique-gold-light"
                >
                  Corporate &amp; Musical Events
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="transition-colors hover:text-antique-gold-light"
                >
                  Special Arrangements
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="text-[11px] font-medium tracking-[0.24em] text-antique-gold-light uppercase">
              Contact
            </h3>
            {hasAnyContact ? (
              <ul className="mt-5 space-y-3 text-sm font-light">
                {hasPhone && (
                  <li>
                    <a
                      href={`tel:${siteConfig.contact.phoneHref}`}
                      className="transition-colors hover:text-antique-gold-light"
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
                      className="transition-colors hover:text-antique-gold-light"
                    >
                      WhatsApp Us
                    </a>
                  </li>
                )}
                {hasEmail && (
                  <li>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="transition-colors hover:text-antique-gold-light"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </li>
                )}
                {hasAddress && (
                  <li className="leading-relaxed text-soft-white/65">
                    {siteConfig.contact.address}
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-5 text-sm font-light text-soft-white/55">
                Contact details will appear here once provided.
              </p>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium tracking-[0.18em] text-soft-white/70 uppercase transition-colors hover:text-antique-gold-light"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-center text-[11px] font-light tracking-[0.12em] text-soft-white/50 sm:flex-row sm:text-left">
          <p>
            &copy; {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/admin"
              className="transition-colors hover:text-antique-gold-light"
            >
              Admin Prototype
            </Link>
            <span>simharchanaevents.com</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
