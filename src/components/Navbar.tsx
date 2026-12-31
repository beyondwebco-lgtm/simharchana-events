"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, X } from "lucide-react";
import { hasWhatsApp, navLinks, siteConfig } from "@/config/site";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      if (pathname.startsWith("/events")) {
        setActiveHash("/events");
      } else {
        setActiveHash("");
      }
      return;
    }

    setActiveHash("/");
    const targets = [
      { id: "home", href: "/" },
      { id: "about", href: "/#about" },
      { id: "services", href: "/#services" },
      { id: "events-preview", href: "/events" },
      { id: "contact", href: "/#contact" },
    ];

    const elements = targets
      .map((t) => ({ ...t, el: document.getElementById(t.id) }))
      .filter((t): t is { id: string; href: string; el: HTMLElement } =>
        Boolean(t.el)
      );

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const match = targets.find((t) => t.id === visible[0]?.target.id);
        if (match) setActiveHash(match.href);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((item) => observer.observe(item.el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const whatsappHref = hasWhatsApp
    ? `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${siteConfig.name}, I would like to enquire about an upcoming celebration.`
      )}`
    : "";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled || mobileOpen
          ? "border-hairline bg-ivory/98 shadow-[0_6px_28px_-18px_rgba(27,28,27,0.18)] backdrop-blur-md"
          : "border-hairline/70 bg-ivory/95 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[88px] lg:px-12">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
          aria-label={`${siteConfig.name} — Home`}
        >
          <span className="relative h-12 w-12 overflow-hidden rounded-full border border-antique-gold/50 bg-white sm:h-[52px] sm:w-[52px]">
            <Image
              src="/images/logo.jpeg"
              alt={`${siteConfig.name} logo`}
              fill
              sizes="52px"
              className="object-contain p-0.5"
              priority
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-lg font-semibold tracking-[0.06em] text-charcoal sm:text-xl">
              Simharchana
            </span>
            <span className="mt-1 text-[10px] font-medium tracking-[0.28em] text-antique-gold-dark uppercase">
              Events
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-8 lg:flex xl:gap-10"
          aria-label="Primary navigation"
        >
          {navLinks.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors focus:outline-none focus-visible:text-antique-gold-dark ${
                  isActive
                    ? "text-charcoal"
                    : "text-warm-grey hover:text-charcoal"
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-px bg-antique-gold transition-all duration-300 ${
                    isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {hasWhatsApp && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-warm-grey transition-colors hover:border-antique-gold hover:text-antique-gold-dark focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} />
            </a>
          )}
          <Link
            href="/#contact"
            className="inline-flex items-center justify-center bg-antique-gold px-6 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            Enquire Now
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center border border-hairline bg-ivory text-charcoal transition-colors hover:border-antique-gold hover:text-antique-gold-dark focus:outline-none focus-visible:ring-1 focus-visible:ring-antique-gold lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-hairline bg-ivory px-6 pb-9 pt-5 shadow-xl lg:hidden"
        >
          <nav
            className="mx-auto flex max-w-md flex-col divide-y divide-hairline/70"
            aria-label="Mobile navigation"
          >
            {navLinks.map((link) => {
              const isActive = activeHash === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between py-4 text-xs font-medium tracking-[0.22em] uppercase transition-colors ${
                    isActive
                      ? "text-antique-gold-dark"
                      : "text-charcoal hover:text-antique-gold-dark"
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="h-1 w-6 bg-antique-gold" aria-hidden="true" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mx-auto mt-6 flex max-w-md flex-col gap-3">
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center bg-antique-gold px-6 py-3.5 text-xs font-medium tracking-[0.22em] text-soft-white uppercase transition-colors hover:bg-antique-gold-dark"
            >
              Enquire Now
            </Link>
            {hasWhatsApp && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 border border-hairline bg-cream px-6 py-3 text-xs font-medium tracking-[0.18em] text-charcoal uppercase transition-colors hover:border-antique-gold"
              >
                <MessageCircle className="h-4 w-4 text-antique-gold-dark" strokeWidth={1.6} />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
