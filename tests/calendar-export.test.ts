import { describe, expect, it } from "vitest";

import { eventDate } from "@/engine/calendar/dates";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import {
  toCalendarCsv,
  toIcs,
  toWordHtml,
  type CalendarRow,
} from "@/lib/calendar-export";

const rows: CalendarRow[] = CALENDAR_EVENTS.slice(0, 3).map((event) => ({
  event,
  date: eventDate(event, 2026),
}));

describe("calendar export", () => {
  it("writes CSV with quoted cells", () => {
    const csv = toCalendarCsv(rows);
    const [header, ...lines] = csv.split("\n");
    expect(header).toBe('"Date","Event","Category","Regions","Keywords","Source"');
    expect(lines).toHaveLength(rows.length);
    expect(lines[0]).toMatch(/^"2026-\d{2}-\d{2}"/);
  });

  it("writes a valid ICS file", () => {
    const ics = toIcs(rows, { now: new Date("2026-12-14T10:00:00Z") });

    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTAMP:20261214T100000Z");
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(rows.length);
    expect(ics).toContain("DTSTART;VALUE=DATE:2026");

    // Every line respects the 75-octet fold limit.
    for (const line of ics.split("\r\n")) {
      expect(line.length).toBeLessThanOrEqual(75);
    }
    // Folded descriptions continue with a leading space.
    expect(ics).toMatch(/\r\n /);
  });

  it("escapes ICS special characters", () => {
    const [event] = CALENDAR_EVENTS;
    const ics = toIcs(
      [{ event: { ...event, name: "A, B; C" }, date: eventDate(event, 2026) }],
      { now: new Date("2026-12-14T10:00:00Z") },
    );
    expect(ics).toContain("SUMMARY:A\\, B\\; C");
  });

  it("writes a Word-compatible document", () => {
    const html = toWordHtml(rows, 2026);
    expect(html).toContain("<table");
    expect(html).toContain("microstockGuru 2026 events");
    expect(html.match(/<tr>/g)).toHaveLength(rows.length + 1);
  });
});
