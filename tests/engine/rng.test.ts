import { describe, expect, it } from "vitest";

import { createRng, hashSeed } from "@/engine/rng";

describe("rng", () => {
  it("hashes stably", () => {
    expect(hashSeed("amber-otter-42")).toBe(hashSeed("amber-otter-42"));
    expect(hashSeed("a")).not.toBe(hashSeed("b"));
  });

  it("replays the same sequence", () => {
    const a = createRng("seed");
    const b = createRng("seed");
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("stays in range", () => {
    const rng = createRng("range");
    for (let i = 0; i < 1000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("provides deterministic helpers", () => {
    const rng = createRng("helpers");
    expect(rng.int(2, 4)).toBeGreaterThanOrEqual(2);
    expect(rng.int(2, 4)).toBeLessThanOrEqual(4);
    expect(rng.range(5, 6)).toBeGreaterThanOrEqual(5);
    expect(rng.chance(1)).toBe(true);
    expect(rng.chance(0)).toBe(false);

    const items = ["a", "b", "c"];
    expect(items).toContain(rng.pick(items));
    expect(rng.shuffle(items).sort()).toEqual(["a", "b", "c"]);
  });
});
