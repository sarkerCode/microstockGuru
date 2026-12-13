import { describe, expect, it } from "vitest";

import { alphaBounds, padBox } from "@/lib/png/trim";

function image(width: number, height: number, alphaAt: Record<number, number>) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (const [index, alpha] of Object.entries(alphaAt)) {
    data[Number(index) * 4 + 3] = alpha;
  }
  return { data, width, height };
}

describe("png trim", () => {
  it("finds the alpha bounds", () => {
    const img = image(4, 4, { 6: 255, 10: 200 });
    expect(alphaBounds(img)).toEqual({ x: 2, y: 1, w: 1, h: 2 });
  });

  it("returns null for a fully transparent image", () => {
    expect(alphaBounds(image(4, 4, {}))).toBeNull();
  });

  it("honors the alpha threshold", () => {
    const img = image(2, 1, { 0: 2, 1: 4 });
    expect(alphaBounds(img, 3)).toEqual({ x: 1, y: 0, w: 1, h: 1 });
  });

  it("pads and squares the box", () => {
    expect(padBox({ x: 10, y: 10, w: 100, h: 50 }, 10)).toEqual({
      x: 0,
      y: 0,
      w: 120,
      h: 70,
    });

    const square = padBox({ x: 10, y: 10, w: 100, h: 50 }, 0, true);
    expect(square.w).toBe(square.h);
  });
});
