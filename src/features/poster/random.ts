import type { Recipe } from "@/recipe/schema";
import { randomRecipe } from "@/features/pattern/random-recipe";

export const MAX_RANDOM_SET = 12;

/** One randomized variation; deterministic for the same salt. */
export function randomPoster(recipe: Recipe, salt: number): Recipe {
  return randomRecipe(recipe, `${recipe.seed}-random-${salt}`);
}

export function randomPosterSet(
  recipe: Recipe,
  count: number,
  salt: number,
): Recipe[] {
  const size = Math.max(1, Math.min(MAX_RANDOM_SET, Math.floor(count)));
  return Array.from({ length: size }, (_, index) =>
    randomPoster(recipe, salt + index),
  );
}
