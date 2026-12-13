import { beforeEach, describe, expect, it } from "vitest";

import { DEFAULT_RECIPE } from "@/recipe/schema";
import { useStudio } from "@/store/studio";

beforeEach(() => {
  useStudio.setState({ recipe: DEFAULT_RECIPE });
  useStudio.temporal.getState().clear();
});

describe("studio store", () => {
  it("undoes and redoes", () => {
    useStudio.getState().setSeed("amber-otter-1");
    useStudio.getState().setSeed("amber-otter-2");

    useStudio.temporal.getState().undo();
    expect(useStudio.getState().recipe.seed).toBe("amber-otter-1");

    useStudio.temporal.getState().redo();
    expect(useStudio.getState().recipe.seed).toBe("amber-otter-2");
  });

  it("steps seeds deterministically", () => {
    useStudio.getState().setSeed("amber-otter-1");

    useStudio.getState().nextSeed();
    expect(useStudio.getState().recipe.seed).toBe("amber-otter-2");

    useStudio.getState().previousSeed();
    expect(useStudio.getState().recipe.seed).toBe("amber-otter-1");
  });
});
