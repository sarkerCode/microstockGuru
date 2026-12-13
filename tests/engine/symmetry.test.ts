import { describe, expect, it } from "vitest";

import {
  applyTransform,
  fitTile,
  symmetryTransforms,
  tileRatioOk,
  wrappedPositions,
  type SymmetryGroup,
} from "@/engine/symmetry";

const groups: SymmetryGroup[] = ["p1", "p2", "pm", "p4m", "p6m"];

describe("symmetry", () => {
  it("returns the expected transform count per group", () => {
    expect(symmetryTransforms("p1", 100, 100)).toHaveLength(1);
    expect(symmetryTransforms("p2", 100, 100)).toHaveLength(2);
    expect(symmetryTransforms("pm", 100, 100)).toHaveLength(2);
    expect(symmetryTransforms("p4m", 100, 100)).toHaveLength(8);
    expect(symmetryTransforms("p6m", 173, 100)).toHaveLength(12);
  });

  it("starts with identity", () => {
    for (const group of groups) {
      expect(symmetryTransforms(group, 100, 100)[0]).toEqual([1, 0, 0, 1, 0, 0]);
    }
  });

  it("applies transforms to points", () => {
    expect(applyTransform([1, 0, 0, 1, 5, 5], [2, 3])).toEqual([7, 8]);
  });

  it("wraps points into nine positions", () => {
    const points = wrappedPositions(10, 20, 100, 50);
    expect(points).toHaveLength(9);
    expect(points).toContainEqual([10, 20]);
    expect(points).toContainEqual([-90, -30]);
    expect(points).toContainEqual([110, 70]);
  });

  it("locks p4m to square and p6m to hex ratio", () => {
    expect(tileRatioOk("p4m", 100, 100)).toBe(true);
    expect(tileRatioOk("p4m", 100, 50)).toBe(false);
    expect(tileRatioOk("p6m", 173, 100)).toBe(true);
    expect(tileRatioOk("p6m", 100, 100)).toBe(false);

    const p4 = fitTile("p4m", 120, 80);
    expect(p4.width).toBe(p4.height);

    const p6 = fitTile("p6m", 200, 80);
    expect(tileRatioOk("p6m", p6.width, p6.height)).toBe(true);
  });
});
