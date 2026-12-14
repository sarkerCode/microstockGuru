import { describe, expect, it } from "vitest";

import { POSTER_PRESETS } from "@/features/poster/presets";
import { withYear } from "@/features/poster/year";

const preset = POSTER_PRESETS[0].recipe;

describe("year-aware templates", () => {
  it("replaces the token in text layers", () => {
    const recipe = {
      ...preset,
      layers: preset.layers.map((layer) =>
        layer.kind === "text"
          ? { ...layer, params: { ...layer.params, text: "Hello {year}" } }
          : layer,
      ),
    };

    const updated = withYear(recipe, 2027);
    const text = updated.layers.find((layer) => layer.kind === "text");
    expect(text?.params.text).toBe("Hello 2027");
  });

  it("replaces an existing year and keeps the layout", () => {
    const recipe = {
      ...preset,
      layers: preset.layers.map((layer) =>
        layer.kind === "text"
          ? { ...layer, params: { ...layer.params, text: "Calendar 2026" } }
          : layer,
      ),
    };

    const updated = withYear(recipe, 2028);
    const text = updated.layers.find((layer) => layer.kind === "text");
    expect(text?.params.text).toBe("Calendar 2028");
    expect(updated.tile).toEqual(recipe.tile);
    expect(updated.palette).toEqual(recipe.palette);
    expect(updated.symmetry).toBe(recipe.symmetry);
    expect(updated.layers).toHaveLength(recipe.layers.length);
  });

  it("is stable when applied again", () => {
    const once = withYear(preset, 2029);
    expect(withYear(once, 2029)).toEqual(once);
  });
});
