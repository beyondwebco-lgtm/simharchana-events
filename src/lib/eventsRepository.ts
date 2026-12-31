import { demoCategories, demoEvents } from "@/data/demoEvents";
import type {
  CreateCategoryInput,
  CreateEventInput,
  EventCategory,
  EventItem,
  EventsDataStore,
  UpdateCategoryInput,
  UpdateEventInput,
} from "@/types/events";

const CATEGORIES_STORAGE_KEY = "simharchana-events:categories:v1";
const EVENTS_STORAGE_KEY = "simharchana-events:events:v1";
const CHANGE_EVENT_NAME = "simharchana-events:data-changed";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function sortCategories(categories: EventCategory[]): EventCategory[] {
  return [...categories].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return a.name.localeCompare(b.name);
  });
}

function readJson<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT_NAME));
  } catch {
    throw new Error(
      "Unable to save changes to browser storage. Your browser storage may be full or restricted."
    );
  }
}

function loadCategories(): EventCategory[] {
  const stored = readJson<EventCategory[]>(CATEGORIES_STORAGE_KEY);
  if (stored === null) return sortCategories(demoCategories);
  return sortCategories(stored);
}

function loadEvents(): EventItem[] {
  const stored = readJson<EventItem[]>(EVENTS_STORAGE_KEY);
  if (stored === null) return demoEvents;
  return stored;
}

export function subscribeEventsData(listener: () => void): () => void {
  if (!isBrowser()) return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === CATEGORIES_STORAGE_KEY ||
      event.key === EVENTS_STORAGE_KEY ||
      event.key === null
    ) {
      listener();
    }
  };

  window.addEventListener(CHANGE_EVENT_NAME, listener);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT_NAME, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

/**
 * Local-storage prototype implementation of EventsDataStore.
 * When Convex is connected later, replace this implementation with
 * Convex query/mutation hooks while keeping the same component interfaces.
 */
export const localEventsStore: EventsDataStore = {
  getCategories(): EventCategory[] {
    return loadCategories();
  },

  getVisibleCategories(): EventCategory[] {
    return loadCategories().filter((cat) => cat.visibility === "visible");
  },

  getCategoryBySlug(slug: string): EventCategory | undefined {
    return loadCategories().find((cat) => cat.slug === slug);
  },

  createCategory(input: CreateCategoryInput): EventCategory {
    const categories = loadCategories();
    const cleanName = input.name.trim();
    const cleanSlug = slugify(input.slug || cleanName);

    if (!cleanName) throw new Error("Category name is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");
    if (categories.some((cat) => cat.slug === cleanSlug)) {
      throw new Error(`Slug "${cleanSlug}" is already used by another category.`);
    }

    const now = new Date().toISOString();
    const created: EventCategory = {
      id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      slug: cleanSlug,
      description: input.description?.trim() || undefined,
      coverImage: input.coverImage?.trim() || undefined,
      coverAlt: input.coverAlt?.trim() || `${cleanName} cover image`,
      displayOrder: Number.isFinite(input.displayOrder) ? input.displayOrder : categories.length + 1,
      visibility: input.visibility,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    };

    writeJson(CATEGORIES_STORAGE_KEY, sortCategories([...categories, created]));
    return created;
  },

  updateCategory(id: string, input: UpdateCategoryInput): EventCategory {
    const categories = loadCategories();
    const index = categories.findIndex((cat) => cat.id === id);
    if (index === -1) throw new Error("Category not found.");

    const existing = categories[index];
    const cleanName =
      input.name !== undefined ? input.name.trim() : existing.name;
    const cleanSlug =
      input.slug !== undefined ? slugify(input.slug) : existing.slug;

    if (!cleanName) throw new Error("Category name is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");
    if (categories.some((cat) => cat.id !== id && cat.slug === cleanSlug)) {
      throw new Error(`Slug "${cleanSlug}" is already used by another category.`);
    }

    const updated: EventCategory = {
      ...existing,
      name: cleanName,
      slug: cleanSlug,
      description:
        input.description !== undefined
          ? input.description.trim() || undefined
          : existing.description,
      coverImage:
        input.coverImage !== undefined
          ? input.coverImage.trim() || undefined
          : existing.coverImage,
      coverAlt:
        input.coverAlt !== undefined
          ? input.coverAlt.trim() || undefined
          : existing.coverAlt,
      displayOrder:
        input.displayOrder !== undefined && Number.isFinite(input.displayOrder)
          ? input.displayOrder
          : existing.displayOrder,
      visibility: input.visibility ?? existing.visibility,
      updatedAt: new Date().toISOString(),
    };

    const next = [...categories];
    next[index] = updated;
    writeJson(CATEGORIES_STORAGE_KEY, sortCategories(next));
    return updated;
  },

  deleteCategory(id: string): void {
    const categories = loadCategories();
    const events = loadEvents();
    const assignedCount = events.filter((evt) => evt.categoryId === id).length;

    if (assignedCount > 0) {
      throw new Error(
        `Cannot delete this category while ${assignedCount} event${
          assignedCount === 1 ? " is" : "s are"
        } assigned to it. Move or delete those events first.`
      );
    }

    writeJson(
      CATEGORIES_STORAGE_KEY,
      categories.filter((cat) => cat.id !== id)
    );
  },

  getEvents(): EventItem[] {
    return loadEvents();
  },

  getPublishedEvents(): EventItem[] {
    const visibleIds = new Set(
      loadCategories()
        .filter((cat) => cat.visibility === "visible")
        .map((cat) => cat.id)
    );
    return loadEvents().filter(
      (evt) => evt.status === "published" && visibleIds.has(evt.categoryId)
    );
  },

  getFeaturedPublishedEvents(): EventItem[] {
    return this.getPublishedEvents().filter((evt) => evt.featured);
  },

  getEventBySlug(slug: string): EventItem | undefined {
    return loadEvents().find((evt) => evt.slug === slug);
  },

  getEventsByCategory(categoryId: string, publishedOnly = false): EventItem[] {
    const events = loadEvents().filter((evt) => evt.categoryId === categoryId);
    if (!publishedOnly) return events;
    return events.filter((evt) => evt.status === "published");
  },

  createEvent(input: CreateEventInput): EventItem {
    const events = loadEvents();
    const categories = loadCategories();
    const cleanTitle = input.title.trim();
    const cleanSlug = slugify(input.slug || cleanTitle);

    if (!cleanTitle) throw new Error("Event title is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");
    if (!categories.some((cat) => cat.id === input.categoryId)) {
      throw new Error("Please select a valid category.");
    }
    if (events.some((evt) => evt.slug === cleanSlug)) {
      throw new Error(`Slug "${cleanSlug}" is already used by another event.`);
    }
    if (input.status === "published" && !input.coverImage?.trim()) {
      throw new Error("A cover image is required before publishing an event.");
    }

    const now = new Date().toISOString();
    const created: EventItem = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: cleanTitle,
      slug: cleanSlug,
      categoryId: input.categoryId,
      date: input.date?.trim() || undefined,
      location: input.location?.trim() || undefined,
      description: input.description?.trim() || undefined,
      coverImage: input.coverImage?.trim() || undefined,
      coverAlt: input.coverAlt?.trim() || cleanTitle,
      photos: input.photos ?? [],
      status: input.status,
      featured: Boolean(input.featured),
      isDemo: false,
      isIllustrative: input.isIllustrative,
      createdAt: now,
      updatedAt: now,
    };

    writeJson(EVENTS_STORAGE_KEY, [created, ...events]);
    return created;
  },

  updateEvent(id: string, input: UpdateEventInput): EventItem {
    const events = loadEvents();
    const categories = loadCategories();
    const index = events.findIndex((evt) => evt.id === id);
    if (index === -1) throw new Error("Event not found.");

    const existing = events[index];
    const cleanTitle =
      input.title !== undefined ? input.title.trim() : existing.title;
    const cleanSlug =
      input.slug !== undefined ? slugify(input.slug) : existing.slug;
    const nextCategoryId = input.categoryId ?? existing.categoryId;
    const nextStatus = input.status ?? existing.status;
    const nextCoverImage =
      input.coverImage !== undefined
        ? input.coverImage.trim() || undefined
        : existing.coverImage;

    if (!cleanTitle) throw new Error("Event title is required.");
    if (!cleanSlug) throw new Error("A valid URL slug is required.");
    if (!categories.some((cat) => cat.id === nextCategoryId)) {
      throw new Error("Please select a valid category.");
    }
    if (events.some((evt) => evt.id !== id && evt.slug === cleanSlug)) {
      throw new Error(`Slug "${cleanSlug}" is already used by another event.`);
    }
    if (nextStatus === "published" && !nextCoverImage) {
      throw new Error("A cover image is required before publishing an event.");
    }

    const updated: EventItem = {
      ...existing,
      title: cleanTitle,
      slug: cleanSlug,
      categoryId: nextCategoryId,
      date:
        input.date !== undefined ? input.date.trim() || undefined : existing.date,
      location:
        input.location !== undefined
          ? input.location.trim() || undefined
          : existing.location,
      description:
        input.description !== undefined
          ? input.description.trim() || undefined
          : existing.description,
      coverImage: nextCoverImage,
      coverAlt:
        input.coverAlt !== undefined
          ? input.coverAlt.trim() || cleanTitle
          : existing.coverAlt,
      photos: input.photos ?? existing.photos,
      status: nextStatus,
      featured:
        input.featured !== undefined ? Boolean(input.featured) : existing.featured,
      isIllustrative:
        input.isIllustrative !== undefined
          ? input.isIllustrative
          : existing.isIllustrative,
      updatedAt: new Date().toISOString(),
    };

    const next = [...events];
    next[index] = updated;
    writeJson(EVENTS_STORAGE_KEY, next);
    return updated;
  },

  deleteEvent(id: string): void {
    const events = loadEvents();
    writeJson(
      EVENTS_STORAGE_KEY,
      events.filter((evt) => evt.id !== id)
    );
  },

  resetDemoData(): void {
    writeJson(CATEGORIES_STORAGE_KEY, sortCategories(demoCategories));
    writeJson(EVENTS_STORAGE_KEY, demoEvents);
  },

  clearAllData(): void {
    writeJson(CATEGORIES_STORAGE_KEY, []);
    writeJson(EVENTS_STORAGE_KEY, []);
  },
};
