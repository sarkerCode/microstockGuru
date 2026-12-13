import { describe, expect, it } from "vitest";

import { parseHex, rgbToOklch } from "@/engine/color";
import { tuneHex } from "@/lib/export";

describe("tune pipeline", () => {
  it("keeps a color unchanged with no tune", () => {
    const original = parseHex("#0f766e");
    const tuned = parseHex(tuneHex("#0f766e"));

    expect(Math.abs(original.r - tuned.r)).toBeLessThanOrEqual(1);
    expect(Math.abs(original.g - tuned.g)).toBeLessThanOrEqual(1);
    expect(Math.abs(original.b - tuned.b)).toBeLessThanOrEqual(1);
  });

  it("desaturates to gray", () => {
    const rgb = parseHex(tuneHex("#ff0000", { saturation: -100 }));

    expect(Math.abs(rgb.r - rgb.g)).toBeLessThanOrEqual(2);
    expect(Math.abs(rgb.g - rgb.b)).toBeLessThanOrEqual(2);
  });

  it("brightens and shifts hue", () => {
    const base = rgbToOklch(parseHex("#336699"));

    const brighter = rgbToOklch(
      parseHex(tuneHex("#336699", { brightness: 50 })),
    );
    expect(brighter.l).toBeGreaterThan(base.l);

    const shifted = rgbToOklch(parseHex(tuneHex("#336699", { hue: 90 })));
    const expected = (base.h + 90) % 360;
    expect(Math.abs(shifted.h - expected)).toBeLessThan(2);
  });

  it("increases contrast away from mid lightness", () => {
    const base = rgbToOklch(parseHex("#808080"));
    const contrasted = rgbToOklch(
      parseHex(tuneHex("#808080", { contrast: 100 })),
    );

    expect(Math.abs(contrasted.l - 0.5)).toBeGreaterThan(
      Math.abs(base.l - 0.5),
    );
  });
});
