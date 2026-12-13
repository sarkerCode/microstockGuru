import { describe, expect, it } from "vitest";

import { keyImage } from "@/lib/png/key";

function image(
  width: number,
  height: number,
  pixels: [number, number, number, number][],
) {
  const data = new Uint8ClampedArray(width * height * 4);
  pixels.forEach(([r, g, b, a], index) => {
    data[index * 4] = r;
    data[index * 4 + 1] = g;
    data[index * 4 + 2] = b;
    data[index * 4 + 3] = a;
  });
  return { data, width, height };
}

describe("png keyer", () => {
  it("turns black into transparent and white into opaque", () => {
    const img = image(2, 1, [
      [0, 0, 0, 255],
      [255, 255, 255, 255],
    ]);
    const stats = keyImage(img, { method: "smart" });

    expect(img.data[3]).toBe(0);
    expect(img.data[7]).toBe(255);
    expect(stats.bounds).toEqual({ x: 1, y: 0, w: 1, h: 1 });
  });

  it("applies density as gamma", () => {
    const low = image(1, 1, [[128, 128, 128, 255]]);
    const high = image(1, 1, [[128, 128, 128, 255]]);

    keyImage(low, { method: "smart", density: 50 });
    keyImage(high, { method: "smart", density: 200 });

    expect(high.data[3]).toBeGreaterThan(low.data[3]);
  });

  it("removes faint pixels with cleanup", () => {
    const img = image(1, 1, [[80, 80, 80, 255]]);
    keyImage(img, { method: "smart", cleanup: 60 });
    expect(img.data[3]).toBe(0);
  });

  it("scales by opacity", () => {
    const img = image(1, 1, [[255, 255, 255, 255]]);
    keyImage(img, { method: "smart", opacity: 50 });
    expect(img.data[3]).toBe(128);
  });

  it("recolors with color modes", () => {
    const img = image(1, 1, [[120, 60, 30, 255]]);
    keyImage(img, { method: "smart", colorMode: "white" });
    expect([img.data[0], img.data[1], img.data[2]]).toEqual([255, 255, 255]);
  });

  it("hard mode cuts dim pixels", () => {
    const img = image(2, 1, [
      [20, 20, 20, 255],
      [200, 200, 200, 255],
    ]);
    keyImage(img, { method: "hard", cleanup: 10 });

    expect(img.data[3]).toBe(0);
    expect(img.data[7]).toBe(255);
  });

  it("fades the edges", () => {
    const img = image(3, 3, Array.from({ length: 9 }, () => [255, 255, 255, 255] as [number, number, number, number]));
    keyImage(img, { method: "smart", fade: 100 });

    expect(img.data[(1 * 3 + 1) * 4 + 3]).toBeGreaterThan(
      img.data[3],
    );
  });
});
