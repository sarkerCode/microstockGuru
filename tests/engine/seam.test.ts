import { describe, expect, it } from "vitest";

import { seamScore } from "@/engine/seam";

function periodic(width: number, height: number) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = (((x * 7 + y * 11) % 64) * 4) as number;
      data[i + 1] = (((x * 13 + y * 5) % 64) * 4) as number;
      data[i + 2] = (((x * 3 + y * 17) % 64) * 4) as number;
      data[i + 3] = 255;
    }
  }
  return data;
}

describe("seam validator", () => {
  it("passes a periodic texture", () => {
    const result = seamScore(periodic(64, 64), 64, 64);
    expect(result.ok).toBe(true);
    expect(result.score).toBeGreaterThan(0.8);
  });

  it("fails a hard edge", () => {
    const width = 64;
    const height = 64;
    const data = new Uint8ClampedArray(width * height * 4);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const value = x < width / 2 ? 0 : 255;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 255;
      }
    }

    expect(seamScore(data, width, height).ok).toBe(false);
  });

  it("fails a gradient", () => {
    const width = 64;
    const height = 64;
    const data = new Uint8ClampedArray(width * height * 4);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        data[i] = x * 4;
        data[i + 3] = 255;
      }
    }

    expect(seamScore(data, width, height).ok).toBe(false);
  });

  it("rejects wrong dimensions", () => {
    expect(() => seamScore(new Uint8ClampedArray(10), 4, 4)).toThrow();
  });
});
