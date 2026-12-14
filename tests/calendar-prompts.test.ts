import { describe, expect, it } from "vitest";

import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import {
  imagePrompt,
  PROMPT_PLATFORMS,
  type PromptStyle,
} from "@/engine/calendar/prompts";
import type { CalendarEvent } from "@/engine/calendar/types";

function eventById(id: string): CalendarEvent {
  const event = CALENDAR_EVENTS.find((item) => item.id === id);
  if (!event) throw new Error(`Missing event ${id}`);
  return event;
}

describe("image prompts", () => {
  it("differs for every style", () => {
    const styles: PromptStyle[] = [
      "flat-vector",
      "watercolor",
      "hand-drawn",
      "3d-render",
    ];
    const prompts = styles.map((style) =>
      imagePrompt(eventById("holi"), 3, style),
    );
    expect(new Set(prompts).size).toBe(styles.length);
    for (const prompt of prompts) {
      expect(prompt).toContain("Holi");
      expect(prompt).toContain("March");
      expect(prompt).toContain("aspect ratio");
      expect(prompt).toContain("no text");
    }
  });

  it("uses the platform aspect", () => {
    const instagram = PROMPT_PLATFORMS.find((item) => item.id === "instagram");
    expect(instagram).toBeDefined();
    expect(
      imagePrompt(eventById("diwali"), 11, "flat-vector", instagram?.aspect),
    ).toContain("1:1 aspect ratio");
  });

  it("lists platform presets", () => {
    expect(PROMPT_PLATFORMS.length).toBeGreaterThanOrEqual(4);
    for (const platform of PROMPT_PLATFORMS) {
      expect(platform.aspect).toMatch(/^\d+:\d+$/);
    }
  });
});
