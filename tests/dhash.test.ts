import { describe, expect, it } from "vitest";

import {
  dHash,
  flipHash,
  hammingDistance,
  isPerceptualDuplicate,
  perceptualDistance,
} from "@/engine/metadata/dhash";

type Pixel = [number, number, number];

function image(
  width: number,
  height: number,
  pixel: (x: number, y: number) => Pixel,
) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y);
      const offset = (y * width + x) * 4;
      data[offset] = r;
      data[offset + 1] = g;
      data[offset + 2] = b;
      data[offset + 3] = 255;
    }
  }
  return { data, width, height };
}

const WIDTH = 18;
const HEIGHT = 16;

const gradient = image(WIDTH, HEIGHT, (x) => [x * 12, x * 12, x * 12]);
const vignette = image(WIDTH, HEIGHT, (x, y) => {
  const distance = Math.abs(x - WIDTH / 2) + Math.abs(y - HEIGHT / 2);
  const value = Math.max(0, 255 - distance * 20);
  return [value, value, value];
});

describe("perceptual hash", () => {
  it("hashes a solid colour to zero", () => {
    const solid = image(WIDTH, HEIGHT, () => [120, 40, 200]);
    expect(dHash(solid)).toBe("0000000000000000");
  });

  it("ignores a palette change with the same structure", () => {
    const warm = image(WIDTH, HEIGHT, (x) => [x * 12, x * 4, x * 2]);
    const cool = image(WIDTH, HEIGHT, (x) => [x * 3, x * 6, x * 12]);
    expect(dHash(warm)).toBe(dHash(cool));
  });

  it("matches a horizontally flipped image", () => {
    const original = dHash(gradient);
    const flipped = dHash(
      image(WIDTH, HEIGHT, (x) => [(WIDTH - 1 - x) * 12, (WIDTH - 1 - x) * 12, (WIDTH - 1 - x) * 12]),
    );
    expect(perceptualDistance(original, flipped)).toBe(0);
    expect(isPerceptualDuplicate(original, flipped, 0)).toBe(true);
  });

  it("flipHash complements the mirrored rows", () => {
    expect(flipHash("0000000000000000")).toBe("ffffffffffffffff");
  });

  it("separates clearly different structures", () => {
    const distance = hammingDistance(dHash(gradient), dHash(vignette));
    expect(distance).toBeGreaterThan(10);
    expect(isPerceptualDuplicate(dHash(gradient), dHash(vignette))).toBe(false);
  });

  it("rejects invalid pixel sources", () => {
    expect(() => dHash({ data: new Uint8ClampedArray(0), width: 0, height: 0 })).toThrow(
      RangeError,
    );
    expect(() =>
      dHash({ data: new Uint8ClampedArray(8), width: 2, height: 2 }),
    ).toThrow(RangeError);
  });

  it("rejects hashes of different lengths", () => {
    expect(() => hammingDistance("ff", "ffff")).toThrow();
    expect(() => flipHash("ff")).toThrow();
  });
});
