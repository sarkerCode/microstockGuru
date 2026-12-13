import { describe, expect, it } from "vitest";

import {
  createLayer,
  deleteLayer,
  moveLayer,
  toggleLayer,
  updateLayer,
  visibleLayers,
  type Layer,
} from "@/engine/layers";

const base: Layer[] = [
  createLayer({ id: "a" }),
  createLayer({ id: "b" }),
  createLayer({ id: "c" }),
];

describe("layers", () => {
  it("moves layers and clamps at the edges", () => {
    expect(moveLayer(base, "c", -1).map((layer) => layer.id)).toEqual([
      "a",
      "c",
      "b",
    ]);
    expect(moveLayer(base, "a", -1)).toBe(base);
    expect(moveLayer(base, "c", 1)).toBe(base);
  });

  it("toggles visibility and lock", () => {
    expect(toggleLayer(base, "a", "visible")[0].visible).toBe(false);
    expect(toggleLayer(base, "a", "locked")[0].locked).toBe(true);
  });

  it("updates and deletes without mutating", () => {
    expect(updateLayer(base, "b", { opacity: 0.5 })[1].opacity).toBe(0.5);
    expect(deleteLayer(base, "b").map((layer) => layer.id)).toEqual(["a", "c"]);
    expect(base.map((layer) => layer.id)).toEqual(["a", "b", "c"]);
  });

  it("filters hidden layers", () => {
    const layers = base.map((layer, index) =>
      index === 1 ? { ...layer, visible: false } : layer,
    );
    expect(visibleLayers(layers).map((layer) => layer.id)).toEqual(["a", "c"]);
  });
});
