"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import {
  Calendar,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Plus,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { isConvexConfigured } from "@/components/ConvexClientProvider";
import { ConvexErrorBoundary } from "@/components/ConvexErrorBoundary";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminCategories } from "@/components/admin/AdminCategories";
import { AdminEvents } from "@/components/admin/AdminEvents";

type AdminTab = "dashboard" | "categories" | "events";

interface SessionStatus {
  isAuthenticated: boolean;
  isAdmin: boolean;
  email: string | null;
  authorizedEmailHint: string;
}

interface DashboardStats {
  totalCategories: number;
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  recentEvents: Array<{
    _id: string;
    title: string;
    slug: string;
    status: "draft" | "published";
    categoryName: string;
    coverUrl: string | null;
    updatedAt: number;
  }>;
}

function AdminPortalInner() {
  const { signOut } = useAuthActions();
  const session = useQuery(api.admin.getSessionStatus) as
    | SessionStatus
    | undefined;
  const stats = useQuery(
    api.events.getDashboardStats,
    session?.isAdmin ? {} : "skip"
  ) as DashboardStats | undefined;

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [createCategorySignal, setCreateCategorySignal] = useState(0);
  const [createEventSignal, setCreateEventSignal] = useState(0);

  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <p className="text-xs tracking-[0.22em] text-warm-grey uppercase">
          Connecting to Convex...
        </p>
      </div>
    );
  }

  if (!session.isAuthenticated) {
    return <AdminLogin authorizedEmailHint={session.authorizedEmailHint} />;
  }

  if (!session.isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-5 text-center">
        <div className="max-w-md border border-hairline bg-white p-8">
          <h1 className="font-serif text-3xl text-charcoal">
            Access Restricted
          </h1>
          <p className="mt-3 text-sm font-light text-warm-grey">
            Signed in as <strong>{session.email}</strong>, which is not
            authorised to access the Simharchana Events admin portal.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-6 bg-charcoal px-6 py-3 text-[11px] font-medium tracking-[0.2em] text-soft-white uppercase hover:bg-antique-gold"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "categories", label: "Categories", icon: FolderKanban },
    { id: "events", label: "Events", icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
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
                Admin Portal · {session.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium tracking-[0.18em] uppercase">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-hairline bg-ivory px-4 py-2 text-charcoal hover:border-antique-gold"
            >
              <span>View Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 border border-hairline bg-white px-4 py-2 text-warm-grey hover:border-charcoal hover:text-charcoal"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:py-10">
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
                    onClick={() => {
                      setActiveTab("categories");
                      setCreateCategorySignal((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-2 border border-charcoal px-5 py-3 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase hover:border-antique-gold hover:bg-antique-gold hover:text-soft-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Category</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("events");
                      setCreateEventSignal((n) => n + 1);
                    }}
                    className="inline-flex items-center gap-2 bg-antique-gold px-5 py-3 text-[11px] font-medium tracking-[0.18em] text-soft-white uppercase hover:bg-antique-gold-dark"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Event</span>
                  </button>
                  <Link
                    href="/events"
                    className="inline-flex items-center gap-2 border border-hairline bg-white px-5 py-3 text-[11px] font-medium tracking-[0.18em] text-charcoal uppercase hover:border-antique-gold"
                  >
                    <span>View Website</span>
                  </Link>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Total Categories
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-charcoal">
                    {stats?.totalCategories ?? "—"}
                  </p>
                </div>
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Total Events
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-charcoal">
                    {stats?.totalEvents ?? "—"}
                  </p>
                </div>
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Published Events
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-emerald-800">
                    {stats?.publishedEvents ?? "—"}
                  </p>
                </div>
                <div className="border border-hairline bg-white p-6">
                  <p className="text-[10.5px] font-medium tracking-[0.2em] text-warm-grey uppercase">
                    Draft Events
                  </p>
                  <p className="mt-3 font-serif text-5xl font-light text-antique-gold-dark">
                    {stats?.draftEvents ?? "—"}
                  </p>
                </div>
              </div>

              <div className="border border-hairline bg-white p-6">
                <h2 className="font-serif text-2xl text-charcoal">
                  Recent Events
                </h2>
                {!stats ? (
                  <p className="mt-4 text-xs text-warm-grey">Loading...</p>
                ) : stats.recentEvents.length === 0 ? (
                  <p className="mt-4 text-sm font-light text-warm-grey">
                    No events added yet. Click &ldquo;Add Event&rdquo; to upload
                    your first celebration.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-hairline">
                    {stats.recentEvents.map((evt) => (
                      <li
                        key={evt._id}
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden border border-hairline bg-cream">
                            {evt.coverUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={evt.coverUrl}
                                alt={evt.title}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-serif text-lg text-charcoal">
                              {evt.title}
                            </p>
                            <p className="text-xs font-light text-warm-grey">
                              {evt.categoryName}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] uppercase ${
                            evt.status === "published"
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {evt.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <AdminCategories startCreateSignal={createCategorySignal} />
          )}

          {activeTab === "events" && (
            <AdminEvents startCreateSignal={createEventSignal} />
          )}
        </main>
      </div>
    </div>
  );
}

export default function AdminPortalPage() {
  if (!isConvexConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory px-5">
        <div className="max-w-md border border-antique-gold/50 bg-cream p-8 text-center">
          <p className="editorial-label">Admin Portal</p>
          <h1 className="mt-3 font-serif text-3xl text-charcoal">
            Convex Not Configured
          </h1>
          <p className="mt-3 text-sm font-light text-warm-grey">
            Set <code className="text-charcoal">NEXT_PUBLIC_CONVEX_URL</code> to
            connect the admin portal to your Convex deployment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ConvexErrorBoundary fallbackTitle="Unable to connect to Convex Admin">
      <AdminPortalInner />
    </ConvexErrorBoundary>
  );
}
