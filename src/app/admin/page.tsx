"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Settings,
} from "lucide-react";
import { useEventsData } from "@/hooks/useEventsData";
import { AdminCategories } from "@/components/admin/AdminCategories";
import { AdminEvents } from "@/components/admin/AdminEvents";
import { AdminSettings } from "@/components/admin/AdminSettings";

type AdminTab = "dashboard" | "categories" | "events" | "settings";

export default function AdminPortalPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [createCategorySignal, setCreateCategorySignal] = useState(0);
  const [createEventSignal, setCreateEventSignal] = useState(0);
  const { categories, events } = useEventsData();

  const publishedCount = events.filter((e) => e.status === "published").length;
  const draftCount = events.filter((e) => e.status === "draft").length;

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "categories", label: "Categories", icon: FolderKanban },
    { id: "events", label: "Events", icon: Calendar },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const handleQuickAddCategory = () => {
    setActiveTab("categories");
    setCreateCategorySignal((prev) => prev + 1);
  };

  const handleQuickAddEvent = () => {
    setActiveTab("events");
    setCreateEventSignal((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Top Prototype Notice Bar */}
      <div className="border-b border-antique-gold/40 bg-obsidian px-4 py-2.5 text-center text-[11px] font-light tracking-[0.06em] text-soft-white">
        <span className="inline-flex items-center gap-2">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-antique-gold-light" />
          <span>
            <strong className="font-medium text-antique-gold-light">
              Prototype mode:
            </strong>{" "}
            changes are saved only in this browser and are not published to the
            live website. No authentication is connected yet.
          </span>
        </span>
      </div>

      {/* Admin Header */}
      <header className="border-b border-hairline bg-cream">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="relative h-10 w-10 overflow-hidden rounded-full border border-antique-gold/60 bg-white">
              <Image
                src="/images/logo.jpeg"
                alt="Simharchana Events logo"
                fill
                sizes="40px"
                className="object-contain p-0.5"
              />
            </span>
            <div>
              <p className="font-serif text-xl font-medium leading-none text-charcoal">
                Simharchana Events
              </p>
              <p className="mt-1 text-[10px] font-medium tracking-[0.22em] text-antique-gold-dark uppercase">
                Admin Portal · Local Prototype
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-medium tracking-[0.18em] uppercase">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-charcoal hover:text-antique-gold-dark"
            >
              <span>View Events</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/"
              className="border border-hairline bg-ivory px-4 py-2 text-warm-grey hover:border-charcoal hover:text-charcoal"
            >
              Public Site
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:py-10">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 xl:col-span-2">
          <nav
            className="flex flex-row flex-wrap gap-2 lg:flex-col lg:gap-1"
            aria-label="Admin navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 border px-4 py-3 text-left text-[11px] font-medium tracking-[0.18em] uppercase transition-colors ${
                    isActive
                      ? "border-antique-gold bg-charcoal text-soft-white"
                      : "border-hairline bg-white text-warm-grey hover:border-antique-gold hover:text-charcoal"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 xl:col-span-10">
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="editorial-label">Overview</p>
                  <h1 className="mt-2 font-serif text-4xl font-normal text-charcoal">
                    Dashboard
                  </h1>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleQuickAddCategory}
                    className="inline-flex items-center gap-2 border border-charcoal px-5 py-3 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Category</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickAddEvent}
                    className="inline-flex items-center gap-2 bg-antique-gold px-5 py-3 text-[11px] font-medium tracking-[0.18em] text-soft-white uppercase hover:bg-antique-gold-dark"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Event</span>
                  </button>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Total Categories
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-charcoal">
                    {categories.length}
                  </p>
                </div>
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Total Events
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-charcoal">
                    {events.length}
                  </p>
                </div>
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Published Events
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-emerald-800">
                    {publishedCount}
                  </p>
                </div>
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Draft Events
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-antique-gold-dark">
                    {draftCount}
                  </p>
                </div>
              </div>

              {/* Helpful Guidance */}
              <div className="border border-antique-gold/45 bg-cream p-6">
                <h2 className="font-serif text-2xl text-charcoal">
                  How this prototype works
                </h2>
                <p className="mt-2 text-sm font-light leading-relaxed text-warm-grey">
                  Create and organise event categories, upload multiple photos
                  per event, reorder them, pick a cover image, and toggle draft
                  or published status. Changes update the public{" "}
                  <Link
                    href="/events"
                    className="font-medium text-charcoal underline underline-offset-4"
                  >
                    /events
                  </Link>{" "}
                  pages inside this same browser only.
                </p>
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <AdminCategories
              categories={categories}
              events={events}
              startCreateSignal={createCategorySignal}
            />
          )}

          {activeTab === "events" && (
            <AdminEvents
              categories={categories}
              events={events}
              startCreateSignal={createEventSignal}
            />
          )}

          {activeTab === "settings" && <AdminSettings />}
        </main>
      </div>
    </div>
  );
}
