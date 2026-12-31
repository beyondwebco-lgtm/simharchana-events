"use client";

import { useCallback, useEffect, useState } from "react";
import { localEventsStore, subscribeEventsData } from "@/lib/eventsRepository";
import { demoCategories, demoEvents } from "@/data/demoEvents";
import type { EventCategory, EventItem } from "@/types/events";

export function useEventsData() {
  const [hydrated, setHydrated] = useState(false);
  const [categories, setCategories] = useState<EventCategory[]>(demoCategories);
  const [events, setEvents] = useState<EventItem[]>(demoEvents);

  const refresh = useCallback(() => {
    setCategories(localEventsStore.getCategories());
    setEvents(localEventsStore.getEvents());
  }, []);

  useEffect(() => {
    refresh();
    setHydrated(true);
    return subscribeEventsData(refresh);
  }, [refresh]);

  const visibleCategories = categories.filter(
    (cat) => cat.visibility === "visible"
  );
  const visibleCategoryIds = new Set(visibleCategories.map((cat) => cat.id));
  const publishedEvents = events.filter(
    (evt) => evt.status === "published" && visibleCategoryIds.has(evt.categoryId)
  );
  const featuredPublishedEvents = publishedEvents.filter((evt) => evt.featured);

  return {
    hydrated,
    categories,
    visibleCategories,
    events,
    publishedEvents,
    featuredPublishedEvents,
    refresh,
  };
}
