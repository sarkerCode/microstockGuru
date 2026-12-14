import { describe, expect, it } from "vitest";

import { randomizePalette, swapPalette } from "@/features/poster/colors";
import { POSTER_PRESETS } from "@/features/poster/presets";

const base = POSTER_PRESETS[0].recipe;

describe("poster colours", () => {
  it("rotates the palette", () => {
    expect(swapPalette(["#000000", "#111111", "#222222"])).toEqual([
      "#111111",
      "#222222",
      "#000000",
    ]);
    expect(swapPalette(["#000000"])).toEqual(["#000000"]);
    expect(swapPalette([])).toEqual([]);
  });

  it("randomizes deterministically per salt", () => {
    const first = randomizePalette(base, 1);
    expect(randomizePalette(base, 1)).toEqual(first);
    expect(first.length).toBeGreaterThan(0);
    for (const color of first) expect(color).toMatch(/^#[0-9a-f]{6}$/i);
  });
});
