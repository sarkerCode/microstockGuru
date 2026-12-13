import { describe, expect, it } from "vitest";

import { JPG_STYLE_IDS } from "@/engine/jpg/styles";
import { hashScene } from "@/engine/scene";
import { buildJpgScene, type JpgSettings } from "@/features/jpg/build-scene";
import { renderSvg } from "@/renderers/svg";

const settings = (style: JpgSettings["style"]): JpgSettings => ({
  style,
  seed: "jpg-1",
  palette: ["#0b0d10", "#c6f24e", "#f5f5f2", "#f59e0b"],
  width: 400,
  height: 300,
  look: {
    count: 100,
    size: 100,
    lines: 100,
    hue: 0,
    saturation: 100,
    contrast: 0,
    brightness: 0,
  },
  transparent: false,
});

describe("jpg styles", () => {
  it("registers twelve styles", () => {
    expect(JPG_STYLE_IDS).toHaveLength(12);
  });

  for (const id of JPG_STYLE_IDS) {
    it(`${id} is deterministic and finite`, () => {
      const a = buildJpgScene(settings(id));
      const b = buildJpgScene(settings(id));

      expect(hashScene(a)).toBe(hashScene(b));
      expect(a.nodes.length).toBeGreaterThan(0);

      const json = JSON.stringify(a.nodes);
      expect(json).not.toContain("null");
      expect(json).not.toContain("Infinity");
      expect(json).not.toContain("NaN");
    });
  }

  it("exports vector-safe SVG", () => {
    const svg = renderSvg(buildJpgScene(settings("silk")));
    expect(svg).toContain("<svg");
    expect(svg).toContain("<path");
    expect(svg).not.toContain("<image");
  });

  it("keeps a transparent scene background", () => {
    const opaque = buildJpgScene(settings("silk"));
    const transparent = buildJpgScene({ ...settings("silk"), transparent: true });

    expect(opaque.background).not.toBeNull();
    expect(transparent.background).toBeNull();
    expect(transparent.nodes.length).toBeLessThan(opaque.nodes.length);
  });
});
