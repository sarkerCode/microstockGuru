import { describe, expect, it } from "vitest";

import { sceneBounds } from "@/engine/bounds";
import type { Scene } from "@/engine/scene";

const scene = (nodes: Scene["nodes"]): Scene => ({
  width: 100,
  height: 100,
  background: null,
  nodes,
});

describe("scene bounds", () => {
  it("returns null for an empty scene", () => {
    expect(sceneBounds(scene([]))).toBeNull();
  });

  it("measures a circle", () => {
    expect(
      sceneBounds(
        scene([{ type: "circle", x: 10, y: 10, r: 5, fill: "#000000" }]),
      ),
    ).toEqual({ x: 5, y: 5, w: 10, h: 10 });
  });

  it("measures a rect", () => {
    expect(
      sceneBounds(
        scene([
          { type: "rect", x: 10, y: 20, w: 30, h: 40, fill: "#000000" },
        ]),
      ),
    ).toEqual({ x: 10, y: 20, w: 30, h: 40 });
  });

  it("applies group transforms", () => {
    expect(
      sceneBounds(
        scene([
          {
            type: "group",
            transform: [1, 0, 0, 1, 10, 5],
            children: [
              { type: "circle", x: 0, y: 0, r: 5, fill: "#000000" },
            ],
          },
        ]),
      ),
    ).toEqual({ x: 5, y: 0, w: 10, h: 10 });
  });

  it("merges paths and nodes", () => {
    const bounds = sceneBounds(
      scene([
        {
          type: "path",
          points: [
            [0, 0],
            [10, 20],
          ],
          closed: false,
          stroke: "#000000",
        },
        { type: "circle", x: 30, y: 30, r: 2, fill: "#000000" },
      ]),
    );

    expect(bounds).toEqual({ x: 0, y: 0, w: 32, h: 32 });
  });
});
