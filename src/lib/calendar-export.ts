import { addDays, formatDate, type CalendarDate } from "@/engine/calendar/dates";
import type { CalendarEvent } from "@/engine/calendar/types";

export type CalendarRow = { event: CalendarEvent; date: CalendarDate };

const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;

export function toCalendarCsv(rows: CalendarRow[]): string {
  const header = ["Date", "Event", "Category", "Regions", "Keywords", "Source"];
  const lines = rows.map(({ event, date }) =>
    [
      formatDate(date),
      event.name,
      event.category,
      event.regions.join("|"),
      event.keywords.join(", "),
      event.sourceUrl,
    ]
      .map(escapeCsv)
      .join(","),
  );
  return [header.map(escapeCsv).join(","), ...lines].join("\n");
}

const escapeIcs = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

/** RFC 5545: lines longer than 75 octets are folded with CRLF + space. */
function fold(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [line.slice(0, 75)];
  let offset = 75;
  while (offset < line.length) {
    parts.push(` ${line.slice(offset, offset + 74)}`);
    offset += 74;
  }
  return parts.join("\r\n");
}

const icsDate = (date: CalendarDate) => formatDate(date).replace(/-/g, "");

function icsTimestamp(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}` +
    `T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`
  );
}

export function toIcs(
  rows: CalendarRow[],
  options: { now?: Date; calendarName?: string } = {},
): string {
  const stamp = icsTimestamp(options.now ?? new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//microstockGuru//Event Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcs(options.calendarName ?? "microstockGuru events")}`,
  ];

  for (const { event, date } of rows) {
    const description = [
      `Category: ${event.category}`,
      `Regions: ${event.regions.join(", ")}`,
      `Keywords: ${event.keywords.join(", ")}`,
      `Source: ${event.sourceUrl}`,
    ].join("\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}-${date.year}@microstockguru`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(date)}`,
      `DTEND;VALUE=DATE:${icsDate(addDays(date, 1))}`,
      `SUMMARY:${escapeIcs(event.name)}`,
      `DESCRIPTION:${escapeIcs(description)}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Word opens this HTML as a .doc document. */
export function toWordHtml(rows: CalendarRow[], year: number): string {
  const body = rows
    .map(
      ({ event, date }) =>
        `<tr><td>${escapeHtml(formatDate(date))}</td><td>${escapeHtml(
          event.name,
        )}</td><td>${escapeHtml(event.category)}</td><td>${escapeHtml(
          event.regions.join(", "),
        )}</td><td>${escapeHtml(event.keywords.join(", "))}</td></tr>`,
    )
    .join("");

  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>microstockGuru ${year} events</title></head><body><h1>microstockGuru ${year} events</h1><table border="1" cellspacing="0" cellpadding="4"><thead><tr><th>Date</th><th>Event</th><th>Category</th><th>Regions</th><th>Keywords</th></tr></thead><tbody>${body}</tbody></table></body></html>`;
}
