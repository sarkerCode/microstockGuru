import { describe, expect, it } from "vitest";

import {
  contrastRatio,
  oklchToHex,
  parseHex,
  rgbToOklch,
  toHex,
} from "@/engine/color";
import {
  PALETTE_PRESETS,
  harmonyPalette,
  randomPalette,
  type Harmony,
} from "@/engine/palette";
import { createRng } from "@/engine/rng";

describe("color", () => {
  it("parses and formats hex", () => {
    expect(parseHex("#fff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(toHex({ r: 15, g: 118, b: 110 })).toBe("#0f766e");
  });

  it("converts oklch endpoints", () => {
    expect(oklchToHex({ l: 1, c: 0, h: 0 })).toBe("#ffffff");
    expect(oklchToHex({ l: 0, c: 0, h: 0 })).toBe("#000000");

    const white = rgbToOklch({ r: 255, g: 255, b: 255 });
    expect(white.l).toBeCloseTo(1, 3);
    expect(white.c).toBeCloseTo(0, 3);
  });

  it("round-trips in-gamut colors", () => {
    for (const hex of ["#0f766e", "#c6f24e", "#0b0d10", "#fafaf7", "#ff4fa3"]) {
      const original = parseHex(hex);
      const back = parseHex(oklchToHex(rgbToOklch(original)));
      expect(Math.abs(back.r - original.r)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.g - original.g)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.b - original.b)).toBeLessThanOrEqual(1);
    }
  });

  it("computes wcag contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
  });
});

describe("palette", () => {
  it("has valid presets", () => {
    expect(PALETTE_PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of PALETTE_PRESETS) {
      expect(preset.colors).toHaveLength(5);
      preset.colors.forEach((hex) =>
        expect(() => parseHex(hex)).not.toThrow(),
      );
    }
  });

  it("builds harmony palettes", () => {
    const harmonies: Harmony[] = [
      "analogous",
      "complementary",
      "triadic",
      "split",
      "monochrome",
    ];
    for (const harmony of harmonies) {
      const colors = harmonyPalette("#0f766e", harmony);
      expect(colors).toHaveLength(5);
      colors.forEach((hex) => expect(() => parseHex(hex)).not.toThrow());
    }
  });

  it("is deterministic and respects locked colors", () => {
    const a = randomPalette(createRng("palette"), ["#ff0000"]);
    const b = randomPalette(createRng("palette"), ["#ff0000"]);
    expect(a).toEqual(b);
    expect(a[0]).toBe("#ff0000");
  });
});
