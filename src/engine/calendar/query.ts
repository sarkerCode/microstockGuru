import { dateKey, eventDate, type CalendarDate } from "./dates";
import type { CalendarCategory, CalendarEvent, CalendarRegion } from "./types";

export type DatedEvent = {
  event: CalendarEvent;
  date: CalendarDate;
};

export type CalendarFilters = {
  search: string;
  region: CalendarRegion | "all";
  categories: CalendarCategory[];
  sort: "date" | "name" | "category";
};

export const ALL_CATEGORIES: CalendarCategory[] = [
  "holiday",
  "cultural",
  "religious",
  "seasonal",
  "shopping",
  "observance",
];

export const ALL_REGIONS: CalendarRegion[] = [
  "global",
  "north-america",
  "europe",
  "asia",
  "latin-america",
  "oceania",
  "middle-east",
  "africa",
];

export const DEFAULT_FILTERS: CalendarFilters = {
  search: "",
  region: "all",
  categories: ALL_CATEGORIES,
  sort: "date",
};

/** Resolve every event for a year, sorted by date. */
export function resolveYear(
  events: CalendarEvent[],
  year: number,
): DatedEvent[] {
  return events
    .map((event) => ({ event, date: eventDate(event, year) }))
    .sort((a, b) => dateKey(a.date) - dateKey(b.date));
}

/** Global events belong to every region. */
export function matchesRegion(
  event: CalendarEvent,
  region: CalendarRegion | "all",
): boolean {
  return (
    region === "all" ||
    event.regions.includes(region) ||
    event.regions.includes("global")
  );
}

export function filterEvents(
  items: DatedEvent[],
  filters: CalendarFilters,
): DatedEvent[] {
  const term = filters.search.trim().toLowerCase();

  const filtered = items.filter(
    ({ event }) =>
      matchesRegion(event, filters.region) &&
      filters.categories.includes(event.category) &&
      (term === "" ||
        event.name.toLowerCase().includes(term) ||
        event.keywords.some((keyword) => keyword.includes(term))),
  );

  const sorted = [...filtered];
  if (filters.sort === "name") {
    sorted.sort((a, b) => a.event.name.localeCompare(b.event.name));
  } else if (filters.sort === "category") {
    sorted.sort(
      (a, b) =>
        a.event.category.localeCompare(b.event.category) ||
        dateKey(a.date) - dateKey(b.date),
    );
  } else {
    sorted.sort((a, b) => dateKey(a.date) - dateKey(b.date));
  }
  return sorted;
}

/** One bucket per month; index 0 is January. */
export function groupByMonth(items: DatedEvent[]): DatedEvent[][] {
  const months: DatedEvent[][] = Array.from({ length: 12 }, () => []);
  for (const item of items) months[item.date.month - 1].push(item);
  return months;
}
