import { describe, expect, it } from "vitest";

import type { Scene } from "@/engine/scene";
import { renderSvg } from "@/renderers/svg";

const scene: Scene = {
  width: 100,
  height: 100,
  background: "#ffffff",
  nodes: [
    { type: "rect", x: 10, y: 10, w: 20, h: 20, fill: "#000000" },
    {
      type: "group",
      transform: [1, 0, 0, 1, 5, 5],
      children: [{ type: "circle", x: 5, y: 5, r: 2, fill: "#ff0000" }],
    },
    {
      type: "path",
      points: [
        [0, 0],
        [10, 10],
      ],
      closed: true,
      fill: "#00ff00",
      stroke: "#0000ff",
      strokeWidth: 2,
    },
  ],
};

describe("svg renderer", () => {
  it("renders vector-safe primitives", () => {
    const svg = renderSvg(scene);

    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    expect(svg).toContain('viewBox="0 0 100 100"');
    expect(svg).toContain("<rect");
    expect(svg).toContain("<circle");
    expect(svg).toContain("<path");
    expect(svg).toContain('<g transform="matrix(1 0 0 1 5 5)">');
    expect(svg).not.toContain("<image");
  });

  it("matches the canvas primitive count", () => {
    const svg = renderSvg(scene);
    expect(svg.match(/<rect /g)).toHaveLength(2);
    expect(svg.match(/<circle /g)).toHaveLength(1);
    expect(svg.match(/<path /g)).toHaveLength(1);
  });

  it("escapes attribute values", () => {
    const svg = renderSvg({
      width: 10,
      height: 10,
      background: null,
      nodes: [
        {
          type: "rect",
          x: 0,
          y: 0,
          w: 10,
          h: 10,
          fill: '"><script>alert(1)</script>',
        },
      ],
    });

    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&quot;&gt;&lt;script&gt;");
  });
});
