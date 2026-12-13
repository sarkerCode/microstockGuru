import { describe, expect, it } from "vitest";

import { hashScene, type SceneNode } from "@/engine/scene";
import { buildPatternScene } from "@/features/pattern/build-scene";
import { DEFAULT_RECIPE } from "@/recipe/schema";

describe("pattern scene", () => {
  it("is deterministic", () => {
    expect(hashScene(buildPatternScene(DEFAULT_RECIPE))).toBe(
      hashScene(buildPatternScene(DEFAULT_RECIPE)),
    );
  });

  it("changes with the seed", () => {
    expect(hashScene(buildPatternScene(DEFAULT_RECIPE))).not.toBe(
      hashScene(buildPatternScene({ ...DEFAULT_RECIPE, seed: "other-1" })),
    );
  });

  it("keeps transparency and adds layer opacity", () => {
    const scene = buildPatternScene({
      ...DEFAULT_RECIPE,
      background: { type: "transparent", color: "#ffffff" },
      layers: [{ ...DEFAULT_RECIPE.layers[0], opacity: 0.5 }],
    });

    expect(scene.background).toBeNull();
    expect(scene.nodes[0]).toMatchObject({ type: "group", opacity: 0.5 });
  });

  it("skips hidden layers", () => {
    const hidden = buildPatternScene({
      ...DEFAULT_RECIPE,
      layers: [{ ...DEFAULT_RECIPE.layers[0], visible: false }],
    });
    expect(hidden.nodes).toHaveLength(0);
  });

  it("adds symmetry copies", () => {
    const count = (nodes: SceneNode[]): number =>
      nodes.reduce(
        (sum, node) =>
          sum + 1 + (node.type === "group" ? count(node.children) : 0),
        0,
      );

    const p1 = buildPatternScene({ ...DEFAULT_RECIPE, symmetry: "p1" });
    const p4 = buildPatternScene({
      ...DEFAULT_RECIPE,
      symmetry: "p4m",
      tile: { w: 512, h: 512 },
    });
    expect(count(p4.nodes)).toBeGreaterThan(count(p1.nodes));
  });

  it("adds an outline when asked", () => {
    const outlined = buildPatternScene({
      ...DEFAULT_RECIPE,
      layers: [
        {
          ...DEFAULT_RECIPE.layers[0],
          params: { ...DEFAULT_RECIPE.layers[0].params, outlineWidth: 4 },
        },
      ],
    });

    const json = JSON.stringify(outlined);
    expect(json).toContain('"stroke"');
  });
});
