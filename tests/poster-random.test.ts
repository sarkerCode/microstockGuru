import { describe, expect, it } from "vitest";

import { POSTER_PRESETS } from "@/features/poster/presets";
import {
  MAX_RANDOM_SET,
  randomPoster,
  randomPosterSet,
} from "@/features/poster/random";
import { recipeSchema } from "@/recipe/schema";

const base = POSTER_PRESETS[0].recipe;

describe("random poster variations", () => {
  it("is deterministic per salt", () => {
    expect(randomPoster(base, 5)).toEqual(randomPoster(base, 5));
    expect(randomPoster(base, 5).seed).not.toBe(base.seed);
  });

  it("makes N unique valid variants", () => {
    const set = randomPosterSet(base, 6, 100);
    expect(set).toHaveLength(6);
    expect(new Set(set.map((recipe) => recipe.seed)).size).toBe(6);
    for (const recipe of set) {
      expect(recipeSchema.safeParse(recipe).success).toBe(true);
    }
  });

  it("clamps the count", () => {
    expect(randomPosterSet(base, 0, 1)).toHaveLength(1);
    expect(randomPosterSet(base, 99, 1)).toHaveLength(MAX_RANDOM_SET);
  });
});
