import { describe, expect, it } from "vitest";

import { PNG_MODE_IDS } from "@/engine/png/modes";
import { hashScene } from "@/engine/scene";
import { buildPngScene, type PngSettings } from "@/features/png/build-scene";

const settings = (mode: PngSettings["mode"]): PngSettings => ({
  mode,
  seed: "png-1",
  palette: ["#0b0d10", "#c6f24e", "#f5f5f2"],
  width: 400,
  height: 300,
  look: { amount: 100, size: 100, hue: 0, colorStrength: 100 },
});

describe("png modes", () => {
  it("registers six modes", () => {
    expect(PNG_MODE_IDS).toHaveLength(6);
  });

  for (const id of PNG_MODE_IDS) {
    it(`${id} is deterministic and finite`, () => {
      const a = buildPngScene(settings(id));
      const b = buildPngScene(settings(id));

      expect(hashScene(a)).toBe(hashScene(b));
      expect(a.nodes.length).toBeGreaterThan(0);

      const json = JSON.stringify(a.nodes);
      expect(json).not.toContain("null");
      expect(json).not.toContain("Infinity");
      expect(json).not.toContain("NaN");
    });
  }
});
