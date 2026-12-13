import { temporal } from "zundo";
import { create } from "zustand";

import {
  createLayer,
  deleteLayer,
  moveLayer,
  toggleLayer as toggleLayerProp,
  updateLayer as updateLayerProp,
  type Layer,
} from "@/engine/layers";
import { DEFAULT_RECIPE, type Recipe } from "@/recipe/schema";

type StudioState = {
  recipe: Recipe;
  setRecipe: (recipe: Recipe) => void;
  update: (patch: Partial<Recipe>) => void;
  setSeed: (seed: string) => void;
  nextSeed: () => void;
  previousSeed: () => void;
  addLayer: (layer: Partial<Layer> & { id: string }) => void;
  duplicateLayer: (id: string) => void;
  removeLayer: (id: string) => void;
  reorderLayer: (id: string, direction: -1 | 1) => void;
  toggleLayer: (id: string, key: "visible" | "locked") => void;
  updateLayer: (id: string, patch: Partial<Omit<Layer, "id">>) => void;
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
      addLayer: (layer) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            layers: [...state.recipe.layers, createLayer(layer)],
          },
        })),
      duplicateLayer: (id) =>
        set((state) => {
          const index = state.recipe.layers.findIndex(
            (layer) => layer.id === id,
          );
          if (index < 0) return state;

          const source = state.recipe.layers[index];
          const copy = {
            ...source,
            id: `${source.id}-copy-${state.recipe.layers.length}`,
            name: `${source.name} copy`,
          };
          const layers = [...state.recipe.layers];
          layers.splice(index + 1, 0, copy);
          return { recipe: { ...state.recipe, layers } };
        }),
      removeLayer: (id) =>
        set((state) => {
          if (state.recipe.layers.length <= 1) return state;
          return {
            recipe: {
              ...state.recipe,
              layers: deleteLayer(state.recipe.layers, id),
            },
          };
        }),
      reorderLayer: (id, direction) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            layers: moveLayer(state.recipe.layers, id, direction),
          },
        })),
      toggleLayer: (id, key) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            layers: toggleLayerProp(state.recipe.layers, id, key),
          },
        })),
      updateLayer: (id, patch) =>
        set((state) => ({
          recipe: {
            ...state.recipe,
            layers: updateLayerProp(state.recipe.layers, id, patch),
          },
        })),
    }),
    { limit: 50 },
  ),
);
