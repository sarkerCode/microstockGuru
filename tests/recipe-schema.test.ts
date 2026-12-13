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

  it("fills tune defaults for old recipes", () => {
    const old: Record<string, unknown> = { ...DEFAULT_RECIPE };
    delete old.tune;
    expect(recipeSchema.parse(old).tune).toEqual({
      hue: 0,
      saturation: 0,
      contrast: 0,
      brightness: 0,
    });
  });

  it("migrates known versions and rejects the future", () => {
    expect(migrate(DEFAULT_RECIPE).seed).toBe(DEFAULT_RECIPE.seed);
    expect(() => migrate({ ...DEFAULT_RECIPE, v: 99 })).toThrow(/newer/);
  });
});
