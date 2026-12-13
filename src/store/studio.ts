import { temporal } from "zundo";
import { create } from "zustand";

import { DEFAULT_RECIPE, type Recipe } from "@/recipe/schema";

type StudioState = {
  recipe: Recipe;
  setRecipe: (recipe: Recipe) => void;
  update: (patch: Partial<Recipe>) => void;
  setSeed: (seed: string) => void;
  nextSeed: () => void;
  previousSeed: () => void;
};

const stepSeed = (seed: string, direction: 1 | -1) => {
  const match = seed.match(/^(.*-)(\d+)$/);
  if (!match) return `${seed}-${direction > 0 ? 2 : 0}`;

  const value = Math.max(0, Number(match[2]) + direction);
  return `${match[1]}${value}`;
};

export const useStudio = create<StudioState>()(
  temporal(
    (set) => ({
      recipe: DEFAULT_RECIPE,
      setRecipe: (recipe) => set({ recipe }),
      update: (patch) =>
        set((state) => ({ recipe: { ...state.recipe, ...patch } })),
      setSeed: (seed) =>
        set((state) => ({ recipe: { ...state.recipe, seed } })),
      nextSeed: () =>
        set((state) => ({
          recipe: { ...state.recipe, seed: stepSeed(state.recipe.seed, 1) },
        })),
      previousSeed: () =>
        set((state) => ({
          recipe: { ...state.recipe, seed: stepSeed(state.recipe.seed, -1) },
        })),
    }),
    { limit: 50 },
  ),
);
