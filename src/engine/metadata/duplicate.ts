import type { Recipe } from "@/recipe/schema";

const motifOf = (recipe: Recipe) => {
  const layer = recipe.layers.find((item) => item.kind === "motif");
  return String(layer?.params.motif ?? "");
};

const layoutOf = (recipe: Recipe) => {
  const layer = recipe.layers.find((item) => item.kind === "motif");
  return String(layer?.params.layout ?? "");
};

const paletteOverlap = (a: Recipe, b: Recipe) => {
  const left = new Set(a.palette.map((color) => color.toLowerCase()));
  const right = new Set(b.palette.map((color) => color.toLowerCase()));
  const intersection = [...left].filter((color) => right.has(color)).length;
  const union = new Set([...left, ...right]).size;
  return union === 0 ? 0 : intersection / union;
};

export function recipeSimilarity(a: Recipe, b: Recipe): number {
  let score = 0;
  if (motifOf(a) === motifOf(b)) score += 0.35;
  if (layoutOf(a) === layoutOf(b)) score += 0.2;
  if (a.symmetry === b.symmetry) score += 0.15;
  score += paletteOverlap(a, b) * 0.3;
  return Number(score.toFixed(3));
}

export const NEAR_DUPLICATE_THRESHOLD = 0.8;

export function isNearDuplicate(a: Recipe, b: Recipe): boolean {
  return recipeSimilarity(a, b) >= NEAR_DUPLICATE_THRESHOLD;
}

/** Return groups of indices that look too similar to each other. */
export function duplicateGroups(recipes: Recipe[]): number[][] {
  const groups: number[][] = [];
  const seen = new Set<number>();

  recipes.forEach((recipe, index) => {
    if (seen.has(index)) return;
    const group = [index];
    for (let other = index + 1; other < recipes.length; other++) {
      if (seen.has(other)) continue;
      if (isNearDuplicate(recipe, recipes[other])) {
        group.push(other);
        seen.add(other);
      }
    }
    if (group.length > 1) {
      seen.add(index);
      groups.push(group);
    }
  });

  return groups;
}
