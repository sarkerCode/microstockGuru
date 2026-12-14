import type {
  CalendarCategory,
  CalendarEvent,
  CalendarRegion,
} from "./types";

const STOP_WORDS = new Set([
  "day",
  "the",
  "and",
  "for",
  "begin",
  "begins",
  "sunday",
  "festival",
]);

const CATEGORY_TERMS: Record<CalendarCategory, string[]> = {
  holiday: ["holiday", "celebration", "greeting card"],
  cultural: ["culture", "tradition", "celebration"],
  religious: ["religious", "faith", "celebration"],
  seasonal: ["season", "seasonal", "nature"],
  shopping: ["sale", "shopping", "promotion"],
  observance: ["observance", "awareness", "remembrance"],
};

const REGION_TERMS: Partial<Record<CalendarRegion, string[]>> = {
  "north-america": ["usa", "american"],
  europe: ["europe"],
  asia: ["asia"],
  "latin-america": ["latin america"],
  oceania: ["australia", "new zealand"],
  "middle-east": ["middle east"],
  africa: ["africa"],
};

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

const SEASONS = (month: number): string[] => {
  if (month <= 2 || month === 12) return ["winter"];
  if (month <= 5) return ["spring"];
  if (month <= 8) return ["summer"];
  return ["autumn", "fall"];
};

const GENERIC = [
  "seamless pattern",
  "background",
  "digital paper",
  "wallpaper",
  "textile print",
  "surface design",
  "wrapping paper",
  "stock illustration",
  "vector",
  "copy space",
];

const unique = (values: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const normalized = value.trim().toLowerCase().replace(/\s+/g, " ");
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }
  return result;
};

/**
 * Marketplace keywords for an event, most relevant first: the first ten
 * weigh most in search, so event-specific terms come before generic ones.
 */
export function eventKeywords(
  event: CalendarEvent,
  month: number,
  maxKeywords: number,
): string[] {
  const nameWords = event.name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));

  return unique([
    ...event.keywords,
    ...nameWords,
    ...CATEGORY_TERMS[event.category],
    ...event.regions.flatMap((region) => REGION_TERMS[region] ?? []),
    MONTHS[month - 1] ?? "",
    ...SEASONS(month),
    ...GENERIC,
  ]).slice(0, Math.max(0, maxKeywords));
}

/** The terms that carry the most search weight. */
export function topKeywords(keywords: string[], count = 10): string[] {
  return keywords.slice(0, count);
}
