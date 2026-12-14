import type { CalendarEvent } from "./types";

export type PromptStyle = "flat-vector" | "watercolor" | "hand-drawn" | "3d-render";

const STYLE_DESCRIPTIONS: Record<PromptStyle, string> = {
  "flat-vector":
    "flat vector illustration, clean geometric shapes, solid colors, no gradients",
  watercolor:
    "soft watercolor painting, gentle washes, visible paper texture, hand-painted",
  "hand-drawn":
    "hand-drawn ink and marker illustration, organic lines, playful imperfections",
  "3d-render":
    "soft 3D render, clay materials, rounded shapes, studio lighting, subtle shadows",
};

export type PromptPlatform = {
  id: string;
  label: string;
  aspect: string;
};

export const PROMPT_STYLES: { id: PromptStyle; label: string }[] = [
  { id: "flat-vector", label: "Flat vector" },
  { id: "watercolor", label: "Watercolor" },
  { id: "hand-drawn", label: "Hand-drawn" },
  { id: "3d-render", label: "3D render" },
];

/** Aspect ratios the marketplaces and social presets expect. */
export const PROMPT_PLATFORMS: PromptPlatform[] = [
  { id: "adobe", label: "Adobe Stock", aspect: "3:2" },
  { id: "shutterstock", label: "Shutterstock", aspect: "4:3" },
  { id: "etsy", label: "Etsy", aspect: "4:3" },
  { id: "instagram", label: "Instagram", aspect: "1:1" },
  { id: "pinterest", label: "Pinterest", aspect: "2:3" },
];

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

/**
 * A ready-to-paste image prompt. Every style produces different wording, and
 * the event, month, palette hints and aspect ratio are always included.
 */
export function imagePrompt(
  event: CalendarEvent,
  month: number,
  style: PromptStyle = "flat-vector",
  aspect = "1:1",
): string {
  const palette = event.keywords.slice(0, 3).join(", ");
  return [
    `${event.name} themed seamless pattern`,
    MONTHS[month - 1] ?? "seasonal",
    STYLE_DESCRIPTIONS[style],
    `motifs inspired by ${palette}`,
    "tileable repeating design, balanced composition",
    `${aspect} aspect ratio`,
    "no text, no watermark",
  ].join(", ");
}
