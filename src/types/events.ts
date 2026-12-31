export type EventStatus = "draft" | "published";
export type CategoryVisibility = "visible" | "hidden";

export interface EventPhoto {
  id: string;
  /** Either a static path (e.g. "/images/...") or an IndexedDB reference ("idb:<id>"). */
  src: string;
  alt: string;
  isIllustrative?: boolean;
}

export interface EventCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  coverImage?: string;
  coverAlt?: string;
  displayOrder: number;
  visibility: CategoryVisibility;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  date?: string;
  location?: string;
  description?: string;
  /** Required before publishing. Matches one of photos[].src or a standalone image ref. */
  coverImage?: string;
  coverAlt?: string;
  photos: EventPhoto[];
  status: EventStatus;
  featured: boolean;
  isDemo?: boolean;
  isIllustrative?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryInput {
  name: string;
  slug: string;
  description?: string;
  coverImage?: string;
  coverAlt?: string;
  displayOrder: number;
  visibility: CategoryVisibility;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

export interface CreateEventInput {
  title: string;
  slug: string;
  categoryId: string;
  date?: string;
  location?: string;
  description?: string;
  coverImage?: string;
  coverAlt?: string;
  photos: EventPhoto[];
  status: EventStatus;
  featured: boolean;
  isIllustrative?: boolean;
}

export type UpdateEventInput = Partial<CreateEventInput>;

/**
 * Data-layer contract designed to be swapped directly with Convex queries/mutations
 * and permanent object storage (e.g. Cloudflare R2 / S3 / Convex File Storage)
 * without rebuilding the public Events pages or Admin UI.
 */
export interface EventsDataStore {
  getCategories(): EventCategory[];
  getVisibleCategories(): EventCategory[];
  getCategoryBySlug(slug: string): EventCategory | undefined;
  createCategory(input: CreateCategoryInput): EventCategory;
  updateCategory(id: string, input: UpdateCategoryInput): EventCategory;
  deleteCategory(id: string): void;

  getEvents(): EventItem[];
  getPublishedEvents(): EventItem[];
  getFeaturedPublishedEvents(): EventItem[];
  getEventBySlug(slug: string): EventItem | undefined;
  getEventsByCategory(categoryId: string, publishedOnly?: boolean): EventItem[];
  createEvent(input: CreateEventInput): EventItem;
  updateEvent(id: string, input: UpdateEventInput): EventItem;
  deleteEvent(id: string): void;

  resetDemoData(): void;
  clearAllData(): void;
}
