import { describe, expect, it } from "vitest";

import { parsePresetImport } from "@/lib/presets-import";
import { DEFAULT_RECIPE } from "@/recipe/schema";

const valid = {
  name: "Citrus tiles",
  category: "Botanical",
  studio: "pattern",
  recipe: DEFAULT_RECIPE,
};

describe("preset import", () => {
  it("accepts one preset or an array", () => {
    expect(parsePresetImport(JSON.stringify(valid)).presets).toHaveLength(1);
    const many = parsePresetImport(JSON.stringify([valid, valid]));
    expect(many.presets).toHaveLength(2);
    expect(many.errors).toEqual([]);
  });

  it("fills defaults", () => {
    const { presets } = parsePresetImport(
      JSON.stringify({ name: "Bare", recipe: DEFAULT_RECIPE }),
    );
    expect(presets[0]).toMatchObject({ category: "General", studio: "pattern" });
  });

  it("reports bad entries and keeps good ones", () => {
    const result = parsePresetImport(
      JSON.stringify([valid, { name: "", recipe: DEFAULT_RECIPE }, { name: "x", recipe: {} }]),
    );
    expect(result.presets).toHaveLength(1);
    expect(result.errors).toHaveLength(2);
    expect(result.errors[0]).toMatch(/^#2:/);
  });

  it("rejects broken JSON and empty lists", () => {
    expect(parsePresetImport("{nope").errors).toEqual(["Invalid JSON"]);
    expect(parsePresetImport("[]").errors).toEqual(["No presets found"]);
  });
});
