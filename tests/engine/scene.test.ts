import { describe, expect, it } from "vitest";

import { hashScene, type Scene } from "@/engine/scene";

const base: Scene = {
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
      closed: false,
      stroke: "#00ff00",
      strokeWidth: 2,
    },
  ],
};

describe("scene hash", () => {
  it("is stable", () => {
    expect(hashScene(base)).toBe(hashScene(structuredClone(base)));
  });

  it("depends on node order", () => {
    const reordered: Scene = { ...base, nodes: [...base.nodes].reverse() };
    expect(hashScene(reordered)).not.toBe(hashScene(base));
  });

  it("quantizes tiny differences", () => {
    const nudged: Scene = {
      ...base,
      nodes: [
        { type: "rect", x: 10.00001, y: 10, w: 20, h: 20, fill: "#000000" },
        ...base.nodes.slice(1),
      ],
    };
    expect(hashScene(nudged)).toBe(hashScene(base));
  });

  it("detects real differences", () => {
    expect(hashScene({ ...base, width: 101 })).not.toBe(hashScene(base));
  });
});
