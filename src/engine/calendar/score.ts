import { addDays, daysBetween, eventDate, type CalendarDate } from "./dates";
import type { CalendarCategory, CalendarEvent } from "./types";

const CATEGORY_SCORE: Record<CalendarCategory, number> = {
  shopping: 95,
  holiday: 90,
  cultural: 85,
  religious: 70,
  seasonal: 60,
  observance: 50,
};

/** Commercial value for a stock designer: category, reach and keyword depth. */
export function eventScore(event: CalendarEvent): number {
  const breadth = Math.min(event.regions.length, 4) * 2;
  const keywordBonus = Math.min(event.keywords.length, 5);
  return Math.min(100, CATEGORY_SCORE[event.category] + breadth + keywordBonus);
}

const LEADS: Record<CalendarCategory, { shoot: number; upload: number }> = {
  shopping: { shoot: 75, upload: 45 },
  holiday: { shoot: 60, upload: 35 },
  cultural: { shoot: 45, upload: 25 },
  religious: { shoot: 45, upload: 25 },
  seasonal: { shoot: 60, upload: 35 },
  observance: { shoot: 30, upload: 18 },
};

export type EventWindows = {
  event: CalendarDate;
  shootStart: CalendarDate;
  uploadStart: CalendarDate;
  uploadEnd: CalendarDate;
};

/** Plan backwards from the event: create first, then upload before the date. */
export function eventWindows(
  event: CalendarEvent,
  year: number,
): EventWindows {
  const date = eventDate(event, year);
  const lead = LEADS[event.category];
  return {
    event: date,
    shootStart: addDays(date, -lead.shoot),
    uploadStart: addDays(date, -lead.upload),
    uploadEnd: addDays(date, -7),
  };
}

export type WindowState =
  | "before"
  | "shoot"
  | "upload"
  | "after";

/** Where a reference date falls in the plan for the event. */
export function windowState(
  windows: EventWindows,
  today: CalendarDate,
): WindowState {
  if (daysBetween(today, windows.shootStart) > 0) return "before";
  if (daysBetween(today, windows.uploadStart) > 0) return "shoot";
  if (daysBetween(today, windows.uploadEnd) >= 0) return "upload";
  return "after";
}

/** Positive = days until the event, negative = days since. */
export function countdown(today: CalendarDate, target: CalendarDate): number {
  return daysBetween(today, target);
}

export type WindowSegments = {
  shoot: { start: number; width: number };
  upload: { start: number; width: number };
};

/**
 * Positions of the shoot and upload windows on a horizon-day bar that ends at
 * the event date. Values are in days, clamped to the horizon.
 */
export function windowSegments(
  windows: EventWindows,
  horizon = 90,
): WindowSegments {
  const shootLead = daysBetween(windows.shootStart, windows.event);
  const uploadLead = daysBetween(windows.uploadStart, windows.event);
  const endLead = daysBetween(windows.uploadEnd, windows.event);
  const clamp = (value: number) => Math.max(0, Math.min(horizon, value));

  const shootStart = clamp(horizon - shootLead);
  const uploadStart = clamp(horizon - uploadLead);
  const uploadEnd = clamp(horizon - endLead);

  return {
    shoot: { start: shootStart, width: Math.max(0, uploadStart - shootStart) },
    upload: { start: uploadStart, width: Math.max(0, uploadEnd - uploadStart) },
  };
}
