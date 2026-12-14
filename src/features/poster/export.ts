import { strToU8, zipSync } from "fflate";

import { buildPatternScene } from "@/features/pattern/build-scene";
import {
  applyPostProcessing,
  planSize,
  setJpegDpi,
} from "@/lib/export";
import type { Recipe } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";
import { renderSvg } from "@/renderers/svg";

/** Stable file names across JPG, SVG and manifest exports. */
export function setFileBase(recipe: Recipe, index: number): string {
  return `poster-${recipe.seed}-${String(index + 1).padStart(2, "0")}`;
}

export function jpgFileName(recipe: Recipe, index: number): string {
  return `${setFileBase(recipe, index)}.jpg`;
}

export function svgFileName(recipe: Recipe, index: number): string {
  return `${setFileBase(recipe, index)}.svg`;
}

export function setManifest(recipes: Recipe[]): string {
  return JSON.stringify(
    {
      studio: "poster",
      generatedBy: "microstockGuru",
      designs: recipes.map((recipe, index) => ({
        file: svgFileName(recipe, index),
        seed: recipe.seed,
        name: recipe.meta.name,
        width: recipe.tile.w,
        height: recipe.tile.h,
        keywords: recipe.meta.keywords,
      })),
    },
    null,
    2,
  );
}

/** Illustrator-safe: grouped layers, no clipping masks, no raster layers. */
export function posterSvg(recipe: Recipe): string {
  return renderSvg(buildPatternScene(recipe));
}

export function svgSetZip(recipes: Recipe[]): Uint8Array {
  const files: Record<string, Uint8Array> = {
    "manifest.json": strToU8(setManifest(recipes)),
  };
  recipes.forEach((recipe, index) => {
    files[svgFileName(recipe, index)] = strToU8(posterSvg(recipe));
  });
  return zipSync(files);
}

/** Browser-only: render one poster to a 300 DPI-tagged JPEG. */
export async function posterJpeg(
  recipe: Recipe,
  longSide = 2000,
  quality = 0.92,
): Promise<Uint8Array> {
  const plan = planSize({
    width: recipe.tile.w,
    height: recipe.tile.h,
    longSide,
  });

  const canvas = document.createElement("canvas");
  canvas.width = plan.width;
  canvas.height = plan.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");

  context.scale(plan.width / recipe.tile.w, plan.height / recipe.tile.h);
  renderScene(context, buildPatternScene(recipe));
  applyPostProcessing(canvas, {
    grain: recipe.post.grain,
    blur: recipe.post.blur,
    seed: recipe.seed,
  });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
  if (!blob) throw new Error("Could not encode the image");

  const bytes = new Uint8Array(await blob.arrayBuffer());
  return setJpegDpi(bytes, 300);
}
