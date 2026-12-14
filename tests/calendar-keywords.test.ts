import { describe, expect, it } from "vitest";

import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import { eventKeywords, topKeywords } from "@/engine/calendar/keywords";
import type { CalendarEvent } from "@/engine/calendar/types";

function eventById(id: string): CalendarEvent {
  const event = CALENDAR_EVENTS.find((item) => item.id === id);
  if (!event) throw new Error(`Missing event ${id}`);
  return event;
}

describe("calendar keywords", () => {
  it("respects the platform cap and never repeats", () => {
    for (const event of CALENDAR_EVENTS) {
      const keywords = eventKeywords(event, 12, 49);
      expect(keywords.length).toBeLessThanOrEqual(49);
      expect(new Set(keywords).size).toBe(keywords.length);
    }
  });

  it("puts event-specific terms in the first ten", () => {
    const keywords = eventKeywords(eventById("diwali"), 11, 49);
    const top = topKeywords(keywords);
    expect(top.length).toBe(10);
    expect(top).toContain("lights");
    expect(top).toContain("diwali");
    expect(top).not.toContain("copy space");
  });

  it("works with a small cap", () => {
    expect(eventKeywords(eventById("christmas"), 12, 3)).toHaveLength(3);
    expect(eventKeywords(eventById("christmas"), 12, 0)).toEqual([]);
  });
});
