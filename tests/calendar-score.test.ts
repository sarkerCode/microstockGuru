import { describe, expect, it } from "vitest";

import { eventDate } from "@/engine/calendar/dates";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import {
  countdown,
  eventScore,
  eventWindows,
  windowSegments,
  windowState,
} from "@/engine/calendar/score";
import type { CalendarEvent } from "@/engine/calendar/types";

const date = (year: number, month: number, day: number) => ({ year, month, day });

function eventById(id: string): CalendarEvent {
  const event = CALENDAR_EVENTS.find((item) => item.id === id);
  if (!event) throw new Error(`Missing event ${id}`);
  return event;
}

describe("event planning", () => {
  it("scores every event between 0 and 100 deterministically", () => {
    for (const event of CALENDAR_EVENTS) {
      const score = eventScore(event);
      expect(score).toBeGreaterThanOrEqual(50);
      expect(score).toBeLessThanOrEqual(100);
      expect(eventScore(event)).toBe(score);
    }
    expect(eventScore(eventById("christmas"))).toBeGreaterThan(
      eventScore(eventById("nowruz")),
    );
  });

  it("plans shoot and upload windows backwards from the event", () => {
    // Christmas: holiday leads (shoot 60, upload 35, upload end 7).
    const windows = eventWindows(eventById("christmas"), 2026);
    expect(windows.event).toEqual(date(2026, 12, 25));
    expect(windows.shootStart).toEqual(date(2026, 10, 26));
    expect(windows.uploadStart).toEqual(date(2026, 11, 20));
    expect(windows.uploadEnd).toEqual(date(2026, 12, 18));
  });

  it("reports the current window state", () => {
    const windows = eventWindows(eventById("christmas"), 2026);
    expect(windowState(windows, date(2026, 10, 1))).toBe("before");
    expect(windowState(windows, date(2026, 11, 1))).toBe("shoot");
    expect(windowState(windows, date(2026, 12, 1))).toBe("upload");
    expect(windowState(windows, date(2026, 12, 26))).toBe("after");
  });

  it("counts down to the event date", () => {
    const target = eventDate(eventById("christmas"), 2026);
    expect(countdown(date(2026, 12, 14), target)).toBe(11);
    expect(countdown(date(2026, 12, 26), target)).toBe(-1);
  });

  it("places windows on a horizon bar", () => {
    const segments = windowSegments(eventWindows(eventById("christmas"), 2026), 90);
    expect(segments.shoot).toEqual({ start: 30, width: 25 });
    expect(segments.upload).toEqual({ start: 55, width: 28 });

    const tight = windowSegments(eventWindows(eventById("nowruz"), 2026), 10);
    expect(tight.shoot.start).toBe(0);
    expect(tight.shoot.width + tight.upload.width).toBeLessThanOrEqual(10);
  });
});
