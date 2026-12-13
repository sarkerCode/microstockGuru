import { describe, expect, it } from "vitest";

import {
  duplicateGroups,
  isNearDuplicate,
  recipeSimilarity,
} from "@/engine/metadata/duplicate";
import { DEFAULT_RECIPE, type Recipe } from "@/recipe/schema";

const variant = (seed: string, patch: Partial<Recipe> = {}): Recipe => ({
  ...DEFAULT_RECIPE,
  seed,
  ...patch,
});

describe("near duplicates", () => {
  it("scores identical recipes high", () => {
    expect(recipeSimilarity(DEFAULT_RECIPE, DEFAULT_RECIPE)).toBe(1);
    expect(isNearDuplicate(DEFAULT_RECIPE, DEFAULT_RECIPE)).toBe(true);
  });

  it("separates different motifs and palettes", () => {
    const other = variant("other", {
      palette: ["#ff0000"],
      layers: [
        {
          ...DEFAULT_RECIPE.layers[0],
          params: { ...DEFAULT_RECIPE.layers[0].params, motif: "leaf" },
        },
      ],
    });
    expect(isNearDuplicate(DEFAULT_RECIPE, other)).toBe(false);
  });

  it("groups duplicates", () => {
    const groups = duplicateGroups([
      variant("a"),
      variant("b"),
      variant("c", { palette: ["#ff0000"] }),
    ]);
    expect(groups).toEqual([[0, 1]]);
  });
});
