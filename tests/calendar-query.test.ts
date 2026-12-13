import { describe, expect, it } from "vitest";

import { formatDate } from "@/engine/calendar/dates";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import {
  ALL_CATEGORIES,
  DEFAULT_FILTERS,
  filterEvents,
  groupByMonth,
  matchesRegion,
  resolveYear,
} from "@/engine/calendar/query";
import type { CalendarEvent } from "@/engine/calendar/types";

function eventById(id: string): CalendarEvent {
  const event = CALENDAR_EVENTS.find((item) => item.id === id);
  if (!event) throw new Error(`Missing event ${id}`);
  return event;
}

describe("calendar queries", () => {
  it("resolves a year sorted by date", () => {
    const items = resolveYear(CALENDAR_EVENTS, 2026);
    expect(items.length).toBe(CALENDAR_EVENTS.length);
    for (let index = 1; index < items.length; index++) {
      expect(
        items[index - 1].date.month * 100 + items[index - 1].date.day,
      ).toBeLessThanOrEqual(
        items[index].date.month * 100 + items[index].date.day,
      );
    }
  });

  it("treats global events as part of every region", () => {
    expect(matchesRegion(eventById("christmas"), "asia")).toBe(true);
    expect(matchesRegion(eventById("thanksgiving-us"), "asia")).toBe(false);
    expect(matchesRegion(eventById("thanksgiving-us"), "north-america")).toBe(true);
    expect(matchesRegion(eventById("thanksgiving-us"), "all")).toBe(true);
  });

  it("composes search, region and category filters", () => {
    const items = resolveYear(CALENDAR_EVENTS, 2026);

    const search = filterEvents(items, {
      ...DEFAULT_FILTERS,
      search: "easter",
    });
    expect(search.length).toBeGreaterThan(0);
    expect(search.every((item) => item.event.name.toLowerCase().includes("easter") || item.event.keywords.some((keyword) => keyword.includes("easter")))).toBe(true);

    const us = filterEvents(items, {
      ...DEFAULT_FILTERS,
      region: "north-america",
      categories: ["holiday"],
    });
    expect(us.length).toBeGreaterThan(0);
    expect(
      us.every(
        (item) =>
          item.event.category === "holiday" &&
          matchesRegion(item.event, "north-america"),
      ),
    ).toBe(true);

    const none = filterEvents(items, {
      ...DEFAULT_FILTERS,
      search: "easter",
      categories: ["shopping"],
    });
    expect(none).toEqual([]);
  });

  it("sorts by name and category", () => {
    const items = resolveYear(CALENDAR_EVENTS, 2026);
    const byName = filterEvents(items, { ...DEFAULT_FILTERS, sort: "name" });
    const names = byName.map((item) => item.event.name);
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names);

    const byCategory = filterEvents(items, {
      ...DEFAULT_FILTERS,
      sort: "category",
    });
    for (let index = 1; index < byCategory.length; index++) {
      expect(
        byCategory[index - 1].event.category.localeCompare(
          byCategory[index].event.category,
        ),
      ).toBeLessThanOrEqual(0);
    }
  });

  it("groups into twelve month buckets", () => {
    const months = groupByMonth(resolveYear(CALENDAR_EVENTS, 2027));
    expect(months).toHaveLength(12);
    months.forEach((month, index) => {
      for (const item of month) expect(item.date.month).toBe(index + 1);
    });
    expect(months.flat().length).toBe(CALENDAR_EVENTS.length);
  });

  it("defaults show every category", () => {
    expect(DEFAULT_FILTERS.categories).toEqual(ALL_CATEGORIES);
    expect(formatDate(resolveYear(CALENDAR_EVENTS, 2026)[0].date)).toMatch(
      /^2026-\d{2}-\d{2}$/,
    );
  });
});
