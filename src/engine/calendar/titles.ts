import type { CalendarEvent } from "./types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

type Template = (event: CalendarEvent, month: number) => string;

// Each template uses different words so the five ideas never collapse.
const TEMPLATES: Template[] = [
  (event) => `${event.name} seamless pattern`,
  (event, month) => `${MONTHS[month - 1]} ${event.name} digital paper`,
  (event) => `${event.name} celebration background`,
  (event) => `Hand-drawn ${event.name.toLowerCase()} illustration`,
  (event) =>
    `${capitalize(event.keywords[0] ?? event.name)} pattern pack for ${event.name.toLowerCase()}`,
];

export function eventTitleIdeas(
  event: CalendarEvent,
  month: number,
  count = TEMPLATES.length,
): string[] {
  const ideas = TEMPLATES.slice(0, count).map((template) =>
    capitalize(template(event, month)),
  );
  return Array.from(new Set(ideas));
}
