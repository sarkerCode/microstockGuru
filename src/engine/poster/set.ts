import type { Recipe } from "@/recipe/schema";

export const MAX_SET_SIZE = 12;

/**
 * N unique variants that share palette, symmetry, format and layer structure.
 * Each variant varies its seed, motif density and rotation spread, so a set
 * looks like one family without duplicates.
 */
export function coordinatedSet(recipe: Recipe, count: number): Recipe[] {
  const size = Math.max(1, Math.min(MAX_SET_SIZE, Math.floor(count)));

  return Array.from({ length: size }, (_, index) => ({
    ...recipe,
    seed: `${recipe.seed}-set-${index + 1}`,
    layers: recipe.layers.map((layer) => ({
      ...layer,
      params: {
        ...layer.params,
        count: Math.min(64, Number(layer.params.count ?? 24) + index * 3),
        rotationSpread: Math.min(100, 40 + index * 20),
      },
    })),
    meta: { ...recipe.meta, name: `${recipe.meta.name} #${index + 1}` },
  }));
}
