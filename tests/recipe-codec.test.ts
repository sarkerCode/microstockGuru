import { describe, expect, it } from "vitest";

import { decodeRecipe, encodeRecipe } from "@/recipe/codec";
import { DEFAULT_RECIPE } from "@/recipe/schema";

describe("recipe codec", () => {
  it("round-trips", () => {
    expect(decodeRecipe(encodeRecipe(DEFAULT_RECIPE))).toEqual(DEFAULT_RECIPE);
  });

  it("rejects garbage and oversized codes", () => {
    expect(() => decodeRecipe("not a recipe")).toThrow();
    expect(() => decodeRecipe("A".repeat(16_001))).toThrow(/too large/);
  });
});
