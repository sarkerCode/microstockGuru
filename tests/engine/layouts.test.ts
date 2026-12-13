import { describe, expect, it } from "vitest";

import { LAYOUTS, LAYOUT_IDS } from "@/engine/layouts";
import { createRng } from "@/engine/rng";

const input = () => ({
  rng: createRng("layout"),
  width: 100,
  height: 50,
  count: 20,
});

describe("layouts", () => {
  for (const id of LAYOUT_IDS) {
    it(`${id} is deterministic and in bounds`, () => {
      const a = LAYOUTS[id].place(input());
      const b = LAYOUTS[id].place(input());

      expect(a).toEqual(b);
      expect(a).toHaveLength(20);

      for (const placement of a) {
        expect(placement.x).toBeGreaterThanOrEqual(0);
        expect(placement.x).toBeLessThanOrEqual(100);
        expect(placement.y).toBeGreaterThanOrEqual(0);
        expect(placement.y).toBeLessThanOrEqual(50);
        expect(placement.rotation).toBeGreaterThanOrEqual(0);
        expect(placement.rotation).toBeLessThan(360);
        expect(placement.scale).toBeGreaterThan(0);
      }
    });
  }

  it("brick offsets alternate rows", () => {
    const placements = LAYOUTS.brick.place({
      rng: createRng("brick"),
      width: 100,
      height: 100,
      count: 9,
    });
    expect(placements[0].x).not.toBe(placements[1].x);
  });
});
