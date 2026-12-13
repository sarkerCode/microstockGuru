import { describe, expect, it } from "vitest";

import { CALENDAR_EVENTS } from "@/engine/calendar/events";

describe("calendar data", () => {
  it("every event is sourced, unique and complete", () => {
    const ids = new Set<string>();
    for (const event of CALENDAR_EVENTS) {
      expect(event.id).not.toBe("");
      expect(ids.has(event.id)).toBe(false);
      ids.add(event.id);
      expect(event.sourceUrl).toMatch(/^https:\/\//);
      expect(event.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(event.regions.length).toBeGreaterThan(0);
      expect(event.keywords.length).toBeGreaterThan(0);
    }
    expect(CALENDAR_EVENTS.length).toBeGreaterThanOrEqual(40);
  });
});
