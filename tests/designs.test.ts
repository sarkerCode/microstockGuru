import { describe, expect, it } from "vitest";

import {
  canView,
  decodeCursor,
  encodeCursor,
  MAX_RECIPE_BYTES,
  normalizeTitle,
  validateRecipePayload,
} from "@/lib/designs";
import { DEFAULT_RECIPE } from "@/recipe/schema";

describe("design rules", () => {
  it("accepts a valid recipe and reports its versions", () => {
    const result = validateRecipePayload(DEFAULT_RECIPE);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.recipeVersion).toBe(DEFAULT_RECIPE.v);
    expect(result.value.engineVersion).toBe(DEFAULT_RECIPE.engine);
  });

  it("rejects invalid and oversized recipes", () => {
    expect(validateRecipePayload({ nope: true }).ok).toBe(false);
    expect(validateRecipePayload(null).ok).toBe(false);

    // Valid per schema (layer params are free-form) but over the byte cap.
    const oversized = {
      ...DEFAULT_RECIPE,
      layers: [
        {
          ...DEFAULT_RECIPE.layers[0],
          params: {
            ...DEFAULT_RECIPE.layers[0].params,
            big: "x".repeat(MAX_RECIPE_BYTES),
          },
        },
      ],
    };
    const result = validateRecipePayload(oversized);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/too large/i);
  });

  it("normalizes titles", () => {
    expect(normalizeTitle("  My pattern  ")).toBe("My pattern");
    expect(normalizeTitle("   ")).toBe("Untitled design");
    expect(normalizeTitle("x".repeat(200))).toHaveLength(120);
  });

  it("keeps private designs to their owner", () => {
    const row = { visibility: "private" as const, userId: "owner" };
    expect(canView(row, "owner")).toBe(true);
    expect(canView(row, "other")).toBe(false);
    expect(canView(row, null)).toBe(false);

    expect(canView({ ...row, visibility: "unlisted" }, null)).toBe(true);
    expect(canView({ ...row, visibility: "public" }, null)).toBe(true);
  });

  it("roundtrips gallery cursors", () => {
    const cursor = { createdAt: new Date("2026-12-14T10:00:00.000Z"), id: "abc-123" };
    expect(decodeCursor(encodeCursor(cursor))).toEqual(cursor);
    expect(decodeCursor(undefined)).toBeNull();
    expect(decodeCursor("garbage")).toBeNull();
  });
});
