import { describe, expect, it } from "vitest";

import { periodicFbm2D, periodicNoise2D } from "@/engine/noise";

describe("periodic noise", () => {
  it("wraps exactly at the period", () => {
    const px = 16;
    const py = 12;
    for (const [x, y] of [
      [0, 0],
      [3.25, 7.5],
      [-2.5, 4.75],
    ]) {
      expect(periodicNoise2D(x + px, y, px, py, 7)).toBe(
        periodicNoise2D(x, y, px, py, 7),
      );
      expect(periodicNoise2D(x, y + py, px, py, 7)).toBe(
        periodicNoise2D(x, y, px, py, 7),
      );
    }
  });

  it("is deterministic and in range", () => {
    const a = periodicNoise2D(1.5, 2.5, 8, 8, 3);
    const b = periodicNoise2D(1.5, 2.5, 8, 8, 3);
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThanOrEqual(1);
  });

  it("fbm tiles too", () => {
    const px = 8;
    const py = 8;
    expect(periodicFbm2D(2.2, 3.3, px, py, 11)).toBeCloseTo(
      periodicFbm2D(2.2 + px, 3.3 + py, px, py, 11),
      10,
    );
  });
});
