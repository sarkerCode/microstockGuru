import type { Recipe } from "@/recipe/schema";

const YEAR_TOKEN = /\{year\}|\b20\d{2}\b/g;

/**
 * Replace `{year}` (or an existing four-digit year) in text layers only.
 * Layout, palette and every other layer stay untouched.
 */
export function withYear(recipe: Recipe, year: number): Recipe {
  return {
    ...recipe,
    layers: recipe.layers.map((layer) =>
      layer.kind === "text"
        ? {
            ...layer,
            params: {
              ...layer.params,
              text: String(layer.params.text ?? "").replace(
                YEAR_TOKEN,
                String(year),
              ),
            },
          }
        : layer,
    ),
  };
}
