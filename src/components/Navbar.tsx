"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { navLinks, siteConfig } from "@/config/site";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? "border-b border-gold-500/20 bg-navy-950/95 shadow-lg shadow-black/40 backdrop-blur-md"
          : "bg-gradient-to-b from-navy-950/90 via-navy-950/55 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="#home"
          className="flex shrink-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg"
          aria-label={`${siteConfig.name} — Home`}
        >
          <span className="relative h-12 w-12 overflow-hidden rounded-full border border-gold-400/70 bg-ivory-50 shadow-md shadow-gold-500/20 sm:h-14 sm:w-14">
            <Image
              src="/images/logo.jpeg"
              alt={`${siteConfig.name} logo`}
              fill
              sizes="56px"
              className="object-contain p-0.5"
              priority
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-base font-bold tracking-[0.12em] text-gold-300 sm:text-lg">
              SIMHARCHANA
            </span>
            <span className="text-[11px] font-semibold tracking-[0.28em] text-ivory-200 sm:text-xs">
              EVENTS
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Primary navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium tracking-wide text-ivory-200 transition-colors hover:text-gold-300 focus:outline-none focus-visible:text-gold-300"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="#contact"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-lg shadow-gold-500/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
          >
            Plan Your Event
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/30 bg-navy-900/80 text-gold-300 transition-colors hover:border-gold-400 hover:bg-navy-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-gold-500/15 bg-navy-950/98 px-4 pb-8 pt-4 shadow-2xl lg:hidden"
        >
          <nav className="mx-auto flex max-w-md flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-4 py-3 text-base font-medium text-ivory-100 transition-colors hover:bg-navy-800 hover:text-gold-300"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4">
              <Link
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-500 px-6 py-3.5 text-base font-semibold text-navy-950 shadow-lg shadow-gold-500/20 transition-all hover:brightness-110"
              >
                Plan Your Event
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
