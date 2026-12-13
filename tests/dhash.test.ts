import { describe, expect, it } from "vitest";

import {
  dHash,
  dHashPair,
  hammingDistance,
  isPerceptualDuplicate,
  mirroredDHash,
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

const flipped = (source: typeof gradient) =>
  image(WIDTH, HEIGHT, (x) => {
    const offset = (0 * WIDTH + (WIDTH - 1 - x)) * 4;
    return [
      source.data[offset],
      source.data[offset + 1],
      source.data[offset + 2],
    ];
  });

describe("perceptual hash", () => {
  it("hashes a solid colour to zero", () => {
    const solid = image(WIDTH, HEIGHT, () => [120, 40, 200]);
    expect(dHash(solid)).toBe("0000000000000000");
    expect(dHashPair(solid)).toEqual({
      hash: "0000000000000000",
      mirrored: "0000000000000000",
    });
  });

  it("ignores a palette change with the same structure", () => {
    const warm = image(WIDTH, HEIGHT, (x) => [x * 12, x * 4, x * 2]);
    const cool = image(WIDTH, HEIGHT, (x) => [x * 3, x * 6, x * 12]);
    expect(dHash(warm)).toBe(dHash(cool));
  });

  it("matches a horizontally flipped image", () => {
    const a = dHashPair(gradient);
    const b = dHashPair(flipped(gradient));
    expect(perceptualDistance(a, b)).toBe(0);
    expect(isPerceptualDuplicate(a, b, 0)).toBe(true);
  });

  it("keeps mirrored orientation exact when cells tie", () => {
    // Column values with plateaus: equal neighbours make bit inversion lossy.
    const values = [10, 10, 20, 20, 30, 30, 40, 40, 50];
    const plateau = image(9, 8, (x) => {
      const value = values[x];
      return [value, value, value];
    });
    const mirroredImage = image(9, 8, (x) => {
      const value = values[8 - x];
      return [value, value, value];
    });

    expect(mirroredDHash(plateau)).toBe(dHash(mirroredImage));
    expect(perceptualDistance(dHashPair(plateau), dHashPair(mirroredImage))).toBe(0);
  });

  it("separates clearly different structures", () => {
    const distance = hammingDistance(dHash(gradient), dHash(vignette));
    expect(distance).toBeGreaterThan(10);
    expect(isPerceptualDuplicate(dHashPair(gradient), dHashPair(vignette))).toBe(
      false,
    );
  });

  it("rejects invalid pixel sources", () => {
    expect(() =>
      dHash({ data: new Uint8ClampedArray(0), width: 0, height: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      dHash({ data: new Uint8ClampedArray(8), width: 2, height: 2 }),
    ).toThrow(RangeError);
  });

  it("rejects hashes of different lengths", () => {
    expect(() => hammingDistance("ff", "ffff")).toThrow();
  });
});
