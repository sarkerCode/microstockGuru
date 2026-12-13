import { describe, expect, it } from "vitest";

import { MOTIFS, MOTIF_IDS } from "@/engine/motifs";
import { createRng } from "@/engine/rng";

const context = (seed: string) => ({
  rng: createRng(seed),
  size: 100,
  color: "#123456",
  accent: "#abcdef",
});

describe("motifs", () => {
  it("registers six motifs", () => {
    expect(MOTIF_IDS).toHaveLength(6);
  });

  for (const id of MOTIF_IDS) {
    it(`${id} is deterministic and finite`, () => {
      const a = MOTIFS[id].draw(context("seed"));
      const b = MOTIFS[id].draw(context("seed"));

      expect(a).toEqual(b);
      expect(a.length).toBeGreaterThan(0);

      const json = JSON.stringify(a);
      expect(json).not.toContain("null");
      expect(json).not.toContain("Infinity");
      expect(json).not.toContain("NaN");
    });
  }
});
