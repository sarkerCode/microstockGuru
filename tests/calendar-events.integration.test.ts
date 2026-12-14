import { existsSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** Runs against a real database only when DATABASE_URL is available. */
function localDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!existsSync(".env.local")) return undefined;
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^DATABASE_URL=(.*)$/);
    if (match) return match[1].trim().replace(/^(['"])(.*)\1$/, "$2");
  }
  return undefined;
}

const url = localDatabaseUrl();
if (url) process.env.DATABASE_URL = url;

const id = "new-year";

describe.skipIf(!url)("calendar overrides (integration)", () => {
  it("upserts, hides and resets an event", async () => {
    const { getDb } = await import("@/db");
    const {
      deleteCalendarEventOverride,
      loadCalendarEvents,
      setCalendarEventHidden,
      upsertCalendarEvent,
    } = await import("@/lib/calendar-events");
    const db = getDb();

    await deleteCalendarEventOverride(db, id);

    await upsertCalendarEvent(db, {
      id,
      name: "New Year Test",
      category: "holiday",
      regions: ["global"],
      rule: { kind: "fixed", month: 1, day: 1 },
      sourceUrl: "https://en.wikipedia.org/wiki/New_Year",
      lastVerified: "2026-12-14",
      keywords: ["new year"],
      hidden: false,
    });
    let events = await loadCalendarEvents(db);
    expect(events.find((event) => event.id === id)?.name).toBe("New Year Test");

    await setCalendarEventHidden(db, id, true);
    events = await loadCalendarEvents(db);
    expect(events.some((event) => event.id === id)).toBe(false);

    await deleteCalendarEventOverride(db, id);
    events = await loadCalendarEvents(db);
    expect(events.find((event) => event.id === id)?.name).toBe("New Year's Day");
  }, 30_000);
});
