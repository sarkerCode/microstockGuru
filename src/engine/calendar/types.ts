export type CalendarRegion =
  | "global"
  | "north-america"
  | "europe"
  | "asia"
  | "latin-america"
  | "oceania"
  | "middle-east"
  | "africa";

export type CalendarCategory =
  | "holiday"
  | "cultural"
  | "religious"
  | "seasonal"
  | "shopping"
  | "observance";

/**
 * How an event's date is computed each year. The engine in `dates.ts`
 * resolves every rule; events never hard-code a year.
 */
export type DateRule =
  | { kind: "fixed"; month: number; day: number }
  | { kind: "nth-weekday"; month: number; weekday: number; nth: number }
  | {
      kind: "easter";
      calendar: "west" | "orthodox";
      offsetDays: number;
    }
  | {
      kind: "moon";
      phase: "new" | "full";
      notBeforeMonth: number;
      notBeforeDay: number;
      offsetDays: number;
    }
  | { kind: "islamic"; month: number; day: number; offsetDays: number };

export type CalendarEvent = {
  id: string;
  name: string;
  category: CalendarCategory;
  regions: CalendarRegion[];
  rule: DateRule;
  /** Where the date rule was checked. */
  sourceUrl: string;
  /** ISO date of the last source check. */
  lastVerified: string;
  keywords: string[];
};
