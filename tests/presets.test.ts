import { describe, expect, it } from "vitest";

import { PRESETS } from "@/recipe/presets";
import { recipeSchema } from "@/recipe/schema";

describe("presets", () => {
  it("ships twelve valid presets with unique ids", () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((preset) => preset.id)).size).toBe(
      PRESETS.length,
    );
    for (const preset of PRESETS) {
      expect(() => recipeSchema.parse(preset.recipe)).not.toThrow();
    }
  });
});
