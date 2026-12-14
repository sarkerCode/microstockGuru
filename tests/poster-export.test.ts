import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it } from "vitest";

import {
  jpgFileName,
  setFileBase,
  setManifest,
  svgFileName,
  svgSetZip,
} from "@/features/poster/export";
import { POSTER_PRESETS } from "@/features/poster/presets";

const recipes = POSTER_PRESETS.slice(0, 3).map((preset) => preset.recipe);

describe("poster set export", () => {
  it("names files consistently", () => {
    expect(setFileBase(recipes[0], 0)).toBe(`poster-${recipes[0].seed}-01`);
    expect(jpgFileName(recipes[0], 0)).toMatch(/\.jpg$/);
    expect(svgFileName(recipes[1], 1)).toMatch(/-02\.svg$/);

    const names = new Set(
      recipes.map((recipe, index) => svgFileName(recipe, index)),
    );
    expect(names.size).toBe(recipes.length);
  });

  it("writes a manifest matching the files", () => {
    const manifest = JSON.parse(setManifest(recipes)) as {
      studio: string;
      designs: { file: string; width: number }[];
    };
    expect(manifest.studio).toBe("poster");
    expect(manifest.designs).toHaveLength(recipes.length);
    manifest.designs.forEach((entry, index) => {
      expect(entry.file).toBe(svgFileName(recipes[index], index));
      expect(entry.width).toBe(recipes[index].tile.w);
    });
  });

  it("zips one Illustrator-safe SVG per design plus the manifest", () => {
    const files = unzipSync(svgSetZip(recipes));
    const names = Object.keys(files).sort();
    expect(names).toContain("manifest.json");
    expect(names).toHaveLength(recipes.length + 1);

    const firstSvg = strFromU8(files[svgFileName(recipes[0], 0)]);
    expect(firstSvg.startsWith("<svg")).toBe(true);
    expect(firstSvg).not.toContain("<clipPath");
    expect(firstSvg).not.toContain("<mask");
    expect(firstSvg).not.toContain("<image");
  });
});
