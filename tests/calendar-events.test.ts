import { describe, expect, it } from "vitest";

import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import type { CalendarEvent } from "@/engine/calendar/types";
import { mergeEvents, parseEventImport } from "@/lib/calendar-events";

const base = CALENDAR_EVENTS[0];

const override = (data: CalendarEvent, hidden = false) => ({
  id: data.id,
  hidden,
  data,
});

describe("calendar overrides", () => {
  it("replaces, hides and adds events", () => {
    const renamed: CalendarEvent = { ...base, name: "Renamed event" };
    const custom: CalendarEvent = { ...base, id: "custom-1", name: "Custom event" };

    const merged = mergeEvents(CALENDAR_EVENTS, [
      override(renamed),
      override(CALENDAR_EVENTS[1], true),
      override(custom),
    ]);

    expect(merged.find((event) => event.id === base.id)?.name).toBe(
      "Renamed event",
    );
    expect(merged.some((event) => event.id === CALENDAR_EVENTS[1].id)).toBe(false);
    expect(merged.some((event) => event.id === "custom-1")).toBe(true);
    expect(merged).toHaveLength(CALENDAR_EVENTS.length);
    // Sorted by name.
    const names = merged.map((event) => event.name);
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names);
  });

  it("parses a single event or an array", () => {
    const input = {
      id: "custom-1",
      name: "Custom",
      category: "cultural",
      regions: ["asia"],
      rule: { kind: "fixed", month: 3, day: 1 },
      sourceUrl: "https://example.com/event",
      lastVerified: "2026-12-14",
      keywords: ["custom"],
    };

    expect(parseEventImport(JSON.stringify(input)).events).toHaveLength(1);
    expect(
      parseEventImport(JSON.stringify([input, { ...input, id: "custom-2" }]))
        .events,
    ).toHaveLength(2);
  });

  it("reports invalid entries", () => {
    expect(parseEventImport("{nope").errors).toEqual(["Invalid JSON"]);
    expect(parseEventImport("[]").errors).toEqual(["No events found"]);

    const result = parseEventImport(
      JSON.stringify([
        {
          id: "bad",
          name: "",
          category: "nope",
          regions: [],
          rule: { kind: "fixed", month: 13, day: 1 },
          sourceUrl: "not-a-url",
          lastVerified: "today",
          keywords: [],
        },
      ]),
    );
    expect(result.events).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatch(/^#1:/);
  });
});
