import { buildPatternScene } from "@/features/pattern/build-scene";
import { recipeSchema } from "@/recipe/schema";
import { renderSvg } from "@/renderers/svg";

/**
 * Preview a design from its stored recipe only: no user images ever exist.
 * Returns null when the recipe cannot be parsed.
 */
export function thumbSvg(recipe: unknown): string | null {
  const parsed = recipeSchema.safeParse(recipe);
  if (!parsed.success) return null;
  return renderSvg(buildPatternScene(parsed.data));
}
