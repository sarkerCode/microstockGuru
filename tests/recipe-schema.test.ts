import { describe, expect, it } from "vitest";

import { DEFAULT_RECIPE, migrate, recipeSchema } from "@/recipe/schema";

describe("recipe schema", () => {
  it("accepts the default recipe", () => {
    expect(recipeSchema.parse(DEFAULT_RECIPE)).toEqual(DEFAULT_RECIPE);
  });

  it("rejects invalid colors, tiles and versions", () => {
    expect(
      recipeSchema.safeParse({ ...DEFAULT_RECIPE, palette: ["red"] }).success,
    ).toBe(false);
    expect(
      recipeSchema.safeParse({ ...DEFAULT_RECIPE, tile: { w: 32, h: 32 } })
        .success,
    ).toBe(false);
    expect(recipeSchema.safeParse({ ...DEFAULT_RECIPE, v: 2 }).success).toBe(
      false,
    );
  });

  it("migrates known versions and rejects the future", () => {
    expect(migrate(DEFAULT_RECIPE).seed).toBe(DEFAULT_RECIPE.seed);
    expect(() => migrate({ ...DEFAULT_RECIPE, v: 99 })).toThrow(/newer/);
  });
});
