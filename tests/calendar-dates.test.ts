import { describe, expect, it } from "vitest";

import {
  addDays,
  compareDates,
  daysBetween,
  daysInMonth,
  eventDate,
  formatDate,
  nextOccurrence,
  resolveRule,
  weekdayOf,
} from "@/engine/calendar/dates";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import type { CalendarEvent, DateRule } from "@/engine/calendar/types";

const date = (year: number, month: number, day: number) => ({ year, month, day });

function eventById(id: string): CalendarEvent {
  const event = CALENDAR_EVENTS.find((item) => item.id === id);
  if (!event) throw new Error(`Missing event ${id}`);
  return event;
}

describe("calendar primitives", () => {
  it("resolves every event for 2026-2030 within its year", () => {
    for (const event of CALENDAR_EVENTS) {
      for (let year = 2026; year <= 2030; year++) {
        const resolved = eventDate(event, year);
        expect(resolved.year).toBe(year);
        expect(resolved.month).toBeGreaterThanOrEqual(1);
        expect(resolved.month).toBeLessThanOrEqual(12);
        expect(resolved.day).toBeGreaterThanOrEqual(1);
        expect(resolved.day).toBeLessThanOrEqual(
          daysInMonth(year, resolved.month),
        );
      }
    }
  });

  it("knows leap years and month lengths", () => {
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
  });

  it("computes weekdays without Date", () => {
    expect(weekdayOf(2026, 12, 14)).toBe(1); // Monday
    expect(weekdayOf(2000, 1, 1)).toBe(6); // Saturday
    expect(weekdayOf(2026, 1, 1)).toBe(4); // Thursday
  });

  it("adds and subtracts days across boundaries", () => {
    expect(addDays(date(2026, 12, 31), 1)).toEqual(date(2027, 1, 1));
    expect(addDays(date(2028, 3, 1), -1)).toEqual(date(2028, 2, 29));
    expect(daysBetween(date(2026, 1, 1), date(2027, 1, 1))).toBe(365);
    expect(compareDates(date(2026, 2, 1), date(2026, 1, 31))).toBeGreaterThan(0);
  });
});

describe("date rules", () => {
  it("resolves fixed dates", () => {
    const rule: DateRule = { kind: "fixed", month: 7, day: 4 };
    expect(resolveRule(rule, 2027)).toEqual(date(2027, 7, 4));
  });

  it("resolves nth and last weekdays", () => {
    // US Thanksgiving: 4th Thursday of November.
    const thanksgiving: DateRule = {
      kind: "nth-weekday",
      month: 11,
      weekday: 4,
      nth: 4,
    };
    expect(resolveRule(thanksgiving, 2026)).toEqual(date(2026, 11, 26));
    expect(resolveRule(thanksgiving, 2027)).toEqual(date(2027, 11, 25));
    expect(resolveRule(thanksgiving, 2028)).toEqual(date(2028, 11, 23));
    expect(resolveRule(thanksgiving, 2029)).toEqual(date(2029, 11, 22));
    expect(resolveRule(thanksgiving, 2030)).toEqual(date(2030, 11, 28));

    // US Memorial Day: last Monday of May.
    const memorial: DateRule = {
      kind: "nth-weekday",
      month: 5,
      weekday: 1,
      nth: -1,
    };
    expect(resolveRule(memorial, 2026)).toEqual(date(2026, 5, 25));
    expect(resolveRule(memorial, 2027)).toEqual(date(2027, 5, 31));
  });

  it("resolves western and orthodox Easter", () => {
    const west = eventById("easter");
    const orthodox = eventById("orthodox-easter");
    const expectedWest = [
      "2026-04-05",
      "2027-03-28",
      "2028-04-16",
      "2029-04-01",
      "2030-04-21",
    ];
    const expectedOrthodox = [
      "2026-04-12",
      "2027-05-02",
      "2028-04-16",
      "2029-04-08",
      "2030-04-28",
    ];

    expectedWest.forEach((iso, index) => {
      expect(formatDate(eventDate(west, 2026 + index))).toBe(iso);
    });
    expectedOrthodox.forEach((iso, index) => {
      expect(formatDate(eventDate(orthodox, 2026 + index))).toBe(iso);
    });
  });

  it("resolves moon-based dates within two days of the observed festival", () => {
    // Observed dates are approximate by nature (the plan allows ±2 days).
    const cases: [string, number, string][] = [
      ["lunar-new-year", 2026, "2026-02-17"],
      ["lunar-new-year", 2027, "2027-02-06"],
      ["lunar-new-year", 2028, "2028-01-26"],
      ["lunar-new-year", 2029, "2029-02-13"],
      ["lunar-new-year", 2030, "2030-02-03"],
      ["holi", 2026, "2026-03-03"],
      ["diwali", 2026, "2026-11-08"],
    ];

    for (const [id, year, observed] of cases) {
      const [y, m, d] = observed.split("-").map(Number);
      const expected = date(y, m, d);
      const actual = eventDate(eventById(id), year);
      expect(Math.abs(daysBetween(expected, actual))).toBeLessThanOrEqual(2);
    }
  });

  it("resolves Islamic dates within two days of the observed date", () => {
    const cases: [string, number, string][] = [
      ["ramadan-start", 2026, "2026-02-18"],
      ["eid-al-fitr", 2026, "2026-03-20"],
      ["eid-al-adha", 2026, "2026-05-27"],
      ["ramadan-start", 2027, "2027-02-08"],
    ];

    for (const [id, year, observed] of cases) {
      const [y, m, d] = observed.split("-").map(Number);
      const actual = eventDate(eventById(id), year);
      expect(Math.abs(daysBetween(date(y, m, d), actual))).toBeLessThanOrEqual(2);
    }
  });
});

describe("next occurrence", () => {
  it("rolls into the next year after the date", () => {
    const christmas = eventById("christmas");
    expect(nextOccurrence(christmas, date(2026, 12, 26))).toEqual(date(2027, 12, 25));
    expect(nextOccurrence(christmas, date(2026, 12, 25))).toEqual(date(2026, 12, 25));
  });
});
