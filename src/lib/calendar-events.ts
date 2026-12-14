import { eq } from "drizzle-orm";
import type { NeonDatabase } from "drizzle-orm/neon-serverless";
import { z } from "zod";

import { calendarEvent } from "@/db/schema";
import * as schema from "@/db/schema";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import type {
  CalendarCategory,
  CalendarEvent,
  CalendarRegion,
} from "@/engine/calendar/types";

type Db = NeonDatabase<typeof schema>;

export type CalendarOverride = {
  id: string;
  hidden: boolean;
  data: CalendarEvent;
};

/** Overrides replace seed events by id; hidden ones are removed. */
export function mergeEvents(
  seed: CalendarEvent[],
  overrides: CalendarOverride[],
): CalendarEvent[] {
  const events = new Map(seed.map((event) => [event.id, event]));
  for (const override of overrides) {
    if (override.hidden) events.delete(override.id);
    else events.set(override.id, override.data);
  }
  return [...events.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const month = z.number().int().min(1).max(12);
const offsetDays = z.number().int().min(-100).max(100);

const dateRuleSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("fixed"), month, day: z.number().int().min(1).max(31) }),
  z.object({
    kind: z.literal("nth-weekday"),
    month,
    weekday: z.number().int().min(0).max(6),
    nth: z.number().int().min(-1).max(5),
  }),
  z.object({
    kind: z.literal("easter"),
    calendar: z.enum(["west", "orthodox"]),
    offsetDays,
  }),
  z.object({
    kind: z.literal("moon"),
    phase: z.enum(["new", "full"]),
    notBeforeMonth: month,
    notBeforeDay: z.number().int().min(1).max(31),
    offsetDays,
  }),
  z.object({
    kind: z.literal("islamic"),
    month,
    day: z.number().int().min(1).max(30),
    offsetDays,
  }),
]);

export const eventImportSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(120),
  category: z.enum([
    "holiday",
    "cultural",
    "religious",
    "seasonal",
    "shopping",
    "observance",
  ]),
  regions: z
    .array(
      z.enum([
        "global",
        "north-america",
        "europe",
        "asia",
        "latin-america",
        "oceania",
        "middle-east",
        "africa",
      ]),
    )
    .min(1),
  rule: dateRuleSchema,
  sourceUrl: z.url(),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  keywords: z.array(z.string().min(1).max(40)).min(1).max(20),
  hidden: z.boolean().default(false),
});

export type CalendarEventImport = z.output<typeof eventImportSchema>;

/** Accept one event object or an array; bad entries are reported, not written. */
export function parseEventImport(json: string): {
  events: CalendarEventImport[];
  errors: string[];
} {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { events: [], errors: ["Invalid JSON"] };
  }

  const list = Array.isArray(value) ? value : [value];
  if (list.length === 0) return { events: [], errors: ["No events found"] };
  if (list.length > 100) {
    return { events: [], errors: ["Import at most 100 events at once"] };
  }

  const events: CalendarEventImport[] = [];
  const errors: string[] = [];
  list.forEach((item, index) => {
    const parsed = eventImportSchema.safeParse(item);
    if (parsed.success) {
      events.push(parsed.data);
    } else {
      errors.push(
        `#${index + 1}: ${parsed.error.issues[0]?.message ?? "invalid event"}`,
      );
    }
  });
  return { events, errors };
}

export async function loadOverrides(db: Db): Promise<CalendarOverride[]> {
  const rows = await db.select().from(calendarEvent);
  return rows.map((row) => ({
    id: row.id,
    hidden: row.hidden,
    data: {
      id: row.id,
      name: row.name,
      category: row.category,
      regions: row.regions,
      rule: row.rule,
      sourceUrl: row.sourceUrl,
      lastVerified: row.lastVerified,
      keywords: row.keywords,
    },
  }));
}

export async function loadCalendarEvents(db: Db): Promise<CalendarEvent[]> {
  return mergeEvents(CALENDAR_EVENTS, await loadOverrides(db));
}

export async function upsertCalendarEvent(
  db: Db,
  input: CalendarEventImport,
): Promise<void> {
  const values = {
    id: input.id,
    name: input.name,
    category: input.category as CalendarCategory,
    regions: input.regions as CalendarRegion[],
    rule: input.rule,
    sourceUrl: input.sourceUrl,
    lastVerified: input.lastVerified,
    keywords: input.keywords,
    hidden: input.hidden,
    updatedAt: new Date(),
  };

  await db
    .insert(calendarEvent)
    .values(values)
    .onConflictDoUpdate({ target: calendarEvent.id, set: values });
}

/** Hiding a seeded event creates an override from the seed data. */
export async function setCalendarEventHidden(
  db: Db,
  id: string,
  hidden: boolean,
): Promise<void> {
  const seed = CALENDAR_EVENTS.find((event) => event.id === id);
  if (!seed) {
    await db
      .update(calendarEvent)
      .set({ hidden, updatedAt: new Date() })
      .where(eq(calendarEvent.id, id));
    return;
  }

  const values = { ...seed, hidden, updatedAt: new Date() };
  await db
    .insert(calendarEvent)
    .values(values)
    .onConflictDoUpdate({ target: calendarEvent.id, set: { hidden } });
}

export async function deleteCalendarEventOverride(
  db: Db,
  id: string,
): Promise<void> {
  await db.delete(calendarEvent).where(eq(calendarEvent.id, id));
}
