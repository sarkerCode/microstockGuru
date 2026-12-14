import { readFileSync } from "node:fs";

import { parse, type PathCommand } from "opentype.js";
import { describe, expect, it } from "vitest";

import type { Scene } from "@/engine/scene";
import {
  flattenCommands,
  outlineSceneText,
  textToPaths,
} from "@/lib/poster/outline";
import { renderSvg } from "@/renderers/svg";

const buffer = readFileSync("public/fonts/BebasNeue-Regular.ttf");
const font = parse(
  buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  ) as ArrayBuffer,
);

describe("text outlining", () => {
  it("flattens move/line/curve commands into polylines", () => {
    const commands: PathCommand[] = [
      { type: "M", x: 0, y: 0 },
      { type: "L", x: 10, y: 0 },
      { type: "C", x1: 12, y1: 0, x2: 12, y2: 10, x: 10, y: 10 },
      { type: "Z" },
    ];

    const lines = flattenCommands(commands, 4);
    expect(lines).toHaveLength(1);
    expect(lines[0].closed).toBe(true);
    expect(lines[0].points).toHaveLength(1 + 1 + 4);
    expect(lines[0].points[0]).toEqual([0, 0]);
    expect(lines[0].points.at(-1)).toEqual([10, 10]);
  });

  it("outlines real text with the bundled font", () => {
    const paths = textToPaths(font, "Guru", {
      fontSize: 100,
      x: 50,
      y: 100,
      align: "center",
      fill: "#000000",
    });

    expect(paths.length).toBeGreaterThan(0);
    for (const node of paths) {
      expect(node.type).toBe("path");
      if (node.type === "path") {
        expect(node.points.length).toBeGreaterThan(2);
        expect(node.fill).toBe("#000000");
      }
    }
  });

  it("centers text on the anchor", () => {
    const options = { fontSize: 80, y: 100, fill: "#000000" };
    const left = textToPaths(font, "Guru", { ...options, x: 0, align: "left" });
    const center = textToPaths(font, "Guru", { ...options, x: 0, align: "center" });
    const leftMin = Math.min(...left.flatMap((node) => (node.type === "path" ? node.points.map(([x]) => x) : [])));
    const centerMin = Math.min(...center.flatMap((node) => (node.type === "path" ? node.points.map(([x]) => x) : [])));
    expect(centerMin).toBeLessThan(leftMin);
  });

  it("removes text from the SVG output", () => {
    const scene: Scene = {
      width: 200,
      height: 200,
      background: null,
      nodes: [
        {
          type: "text",
          x: 10,
          y: 100,
          text: "Hi",
          fontSize: 64,
          fontFamily: "Arial",
          fill: "#000000",
          align: "left",
        },
      ],
    };

    const svg = renderSvg(outlineSceneText(scene, font));
    expect(svg).not.toContain("<text");
    expect(svg).toContain("<path");
  });
});
