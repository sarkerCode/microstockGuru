import { describe, expect, it } from "vitest";

import { planSize } from "@/lib/export";

describe("size planning", () => {
  it("keeps the aspect ratio and hits the long side", () => {
    const plan = planSize({ width: 800, height: 533, longSide: 8000 });
    expect(plan.width).toBe(8000);
    expect(plan.height).toBe(5330);
    expect(plan.megapixels).toBeGreaterThan(4);
  });

  it("raises small exports to the minimum megapixels", () => {
    const plan = planSize({
      width: 100,
      height: 100,
      longSide: 200,
      minMP: 4.2,
    });
    expect(plan.megapixels).toBeGreaterThanOrEqual(4.2);
    expect(plan.width).toBeGreaterThanOrEqual(2048);
  });

  it("caps by max side", () => {
    const plan = planSize({
      width: 1000,
      height: 1000,
      longSide: 20000,
      maxSide: 14000,
    });
    expect(plan.capped).toBe(true);
    expect(Math.max(plan.width, plan.height)).toBeLessThanOrEqual(14000);
  });

  it("rejects invalid input", () => {
    expect(() => planSize({ width: 0, height: 10, longSide: 100 })).toThrow();
    expect(() => planSize({ width: 10, height: 10, longSide: 0 })).toThrow();
  });
});
