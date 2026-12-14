import { describe, expect, it } from "vitest";

import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import { eventTitleIdeas } from "@/engine/calendar/titles";
import type { CalendarEvent } from "@/engine/calendar/types";

function eventById(id: string): CalendarEvent {
  const event = CALENDAR_EVENTS.find((item) => item.id === id);
  if (!event) throw new Error(`Missing event ${id}`);
  return event;
}

describe("title ideas", () => {
  it("makes five varied titles", () => {
    const ideas = eventTitleIdeas(eventById("diwali"), 11);
    expect(ideas).toHaveLength(5);
    expect(new Set(ideas).size).toBe(5);
    for (const idea of ideas) {
      expect(idea.length).toBeGreaterThan(10);
      expect(idea[0]).toBe(idea[0].toUpperCase());
    }
  });

  it("uses the event and month", () => {
    const ideas = eventTitleIdeas(eventById("christmas"), 12);
    expect(ideas[0]).toBe("Christmas seamless pattern");
    expect(ideas[1]).toBe("December Christmas digital paper");
  });

  it("honours the count", () => {
    expect(eventTitleIdeas(eventById("holi"), 3, 2)).toHaveLength(2);
    expect(eventTitleIdeas(eventById("holi"), 3, 0)).toEqual([]);
  });
});
