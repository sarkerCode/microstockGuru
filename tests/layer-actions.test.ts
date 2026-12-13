import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_RECIPE } from "@/recipe/schema";
import { useStudio } from "@/store/studio";

beforeEach(() => {
  useStudio.setState({ recipe: DEFAULT_RECIPE });
  useStudio.temporal.getState().clear();
});

describe("layer actions", () => {
  it("adds, duplicates and reorders layers", () => {
    useStudio.getState().addLayer({ id: "second", name: "Second" });
    expect(useStudio.getState().recipe.layers.map((layer) => layer.id)).toEqual(
      ["motif-1", "second"],
    );

    useStudio.getState().duplicateLayer("second");
    expect(useStudio.getState().recipe.layers).toHaveLength(3);

    useStudio.getState().reorderLayer("second-copy-2", -1);
    expect(useStudio.getState().recipe.layers[1].id).toBe("second-copy-2");
  });

  it("toggles and updates layers", () => {
    useStudio.getState().toggleLayer("motif-1", "visible");
    expect(useStudio.getState().recipe.layers[0].visible).toBe(false);

    useStudio.getState().updateLayer("motif-1", { opacity: 0.4 });
    expect(useStudio.getState().recipe.layers[0].opacity).toBe(0.4);
  });

  it("never removes the last layer", () => {
    useStudio.getState().removeLayer("motif-1");
    expect(useStudio.getState().recipe.layers).toHaveLength(1);
  });

  it("undoes layer operations", () => {
    useStudio.getState().addLayer({ id: "second" });
    useStudio.getState().toggleLayer("second", "locked");

    useStudio.temporal.getState().undo();
    expect(useStudio.getState().recipe.layers[1].locked).toBe(false);

    useStudio.temporal.getState().undo();
    expect(useStudio.getState().recipe.layers).toHaveLength(1);
  });
});
