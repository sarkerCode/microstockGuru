import { describe, expect, it } from "vitest";

import { coordinatedSet, MAX_SET_SIZE } from "@/engine/poster/set";
import { POSTER_PRESETS } from "@/features/poster/presets";

const base = POSTER_PRESETS[0].recipe;

describe("coordinated set", () => {
  it("makes N variants that share the design language", () => {
    const set = coordinatedSet(base, 4);
    expect(set).toHaveLength(4);

    for (const variant of set) {
      expect(variant.palette).toEqual(base.palette);
      expect(variant.symmetry).toBe(base.symmetry);
      expect(variant.tile).toEqual(base.tile);
      expect(variant.layers).toHaveLength(base.layers.length);
    }
  });

  it("keeps every variant unique", () => {
    const set = coordinatedSet(base, 6);
    expect(new Set(set.map((variant) => variant.seed)).size).toBe(6);
    expect(new Set(set.map((variant) => variant.meta.name)).size).toBe(6);
    expect(
      new Set(set.map((variant) => JSON.stringify(variant.layers))).size,
    ).toBe(6);
  });

  it("clamps the size", () => {
    expect(coordinatedSet(base, 0)).toHaveLength(1);
    expect(coordinatedSet(base, 100)).toHaveLength(MAX_SET_SIZE);
    expect(coordinatedSet(base, 2.9)).toHaveLength(2);
  });
});
