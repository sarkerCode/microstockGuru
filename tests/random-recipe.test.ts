import { describe, expect, it } from "vitest";

import { hashScene } from "@/engine/scene";
import { buildPatternScene } from "@/features/pattern/build-scene";
import { randomRecipe } from "@/features/pattern/random-recipe";
import { DEFAULT_RECIPE, recipeSchema } from "@/recipe/schema";

describe("random recipe", () => {
  it("produces a valid, deterministic variant", () => {
    const a = randomRecipe(DEFAULT_RECIPE, "surprise-1");
    const b = randomRecipe(DEFAULT_RECIPE, "surprise-1");

    expect(recipeSchema.parse(a)).toEqual(a);
    expect(hashScene(buildPatternScene(a))).toBe(
      hashScene(buildPatternScene(b)),
    );
  });

  it("changes the seed and the design", () => {
    const variant = randomRecipe(DEFAULT_RECIPE, "surprise-2");
    expect(variant.seed).toBe("surprise-2");
    expect(hashScene(buildPatternScene(variant))).not.toBe(
      hashScene(buildPatternScene(DEFAULT_RECIPE)),
    );
  });
});
