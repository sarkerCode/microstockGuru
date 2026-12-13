import { describe, expect, it } from "vitest";

import { colorName, generateMetadata } from "@/engine/metadata/generate";
import { DEFAULT_RECIPE } from "@/recipe/schema";

describe("metadata generator", () => {
  it("names colors", () => {
    expect(colorName("#ffffff")).toBe("white");
    expect(colorName("#000000")).toBe("black");
    expect(colorName("#0f766e")).toBe("teal");
  });

  it("generates deterministic, capped metadata", () => {
    const a = generateMetadata(DEFAULT_RECIPE, { maxKeywords: 10 });
    const b = generateMetadata(DEFAULT_RECIPE, { maxKeywords: 10 });

    expect(a).toEqual(b);
    expect(a.title.length).toBeLessThanOrEqual(150);
    expect(a.description.length).toBeLessThanOrEqual(200);
    expect(a.keywords).toHaveLength(10);
    expect(new Set(a.keywords).size).toBe(10);
    expect(a.title.toLowerCase()).toContain("dots");
  });

  it("respects a platform cap", () => {
    expect(
      generateMetadata(DEFAULT_RECIPE, { maxKeywords: 49 }).keywords.length,
    ).toBeLessThanOrEqual(49);
  });
});
