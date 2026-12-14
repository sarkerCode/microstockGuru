import { randomPalette } from "@/engine/palette";
import { createRng } from "@/engine/rng";
import type { Recipe } from "@/recipe/schema";

/** Rotate the palette so every colour moves one slot. */
export function swapPalette(palette: string[]): string[] {
  if (palette.length < 2) return palette;
  return [...palette.slice(1), palette[0]];
}

/** Deterministic per salt: same salt, same palette. */
export function randomizePalette(recipe: Recipe, salt: number): string[] {
  return randomPalette(createRng(`${recipe.seed}-${salt}`));
}
