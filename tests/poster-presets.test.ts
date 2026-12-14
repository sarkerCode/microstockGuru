import { describe, expect, it } from "vitest";

import {
  POSTER_CATEGORIES,
  POSTER_FORMATS,
  POSTER_PRESETS,
  validPosterPresets,
  withFormat,
} from "@/features/poster/presets";
import { recipeSchema } from "@/recipe/schema";

describe("poster presets", () => {
  it("ships at least three presets per category", () => {
    expect(POSTER_PRESETS.length).toBeGreaterThanOrEqual(12);
    const ids = new Set(POSTER_PRESETS.map((preset) => preset.id));
    expect(ids.size).toBe(POSTER_PRESETS.length);

    for (const category of POSTER_CATEGORIES) {
      expect(
        POSTER_PRESETS.filter((preset) => preset.category === category).length,
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it("every preset is a valid recipe", () => {
    expect(validPosterPresets()).toHaveLength(POSTER_PRESETS.length);
    for (const preset of POSTER_PRESETS) {
      expect(recipeSchema.safeParse(preset.recipe).success).toBe(true);
      expect(preset.name).not.toBe("");
      expect(preset.recipe.palette.length).toBeGreaterThan(0);
    }
  });

  it("presets use known formats", () => {
    const formatIds = new Set(POSTER_FORMATS.map((format) => format.id));
    for (const preset of POSTER_PRESETS) {
      expect(formatIds.has(preset.format)).toBe(true);
      const format = POSTER_FORMATS.find((item) => item.id === preset.format);
      expect(preset.recipe.tile).toEqual({
        w: format?.width,
        h: format?.height,
      });
    }
  });

  it("changes format without touching the design", () => {
    const preset = POSTER_PRESETS[0];
    const changed = withFormat(preset.recipe, "story");
    expect(changed.tile).toEqual({ w: 1024, h: 1820 });
    expect(changed.seed).toBe(preset.recipe.seed);
    expect(changed.palette).toEqual(preset.recipe.palette);
  });
});
