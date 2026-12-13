"use client";

import { useEffect, useRef } from "react";

import { buildPatternScene } from "@/features/pattern/build-scene";
import { applyPostProcessing } from "@/lib/export/post";
import type { Recipe } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";

const MAX_PREVIEW = 360;

export function PatternCanvas({
  recipe,
  repeat = 1,
  boundary = false,
  offset = false,
}: {
  recipe: Recipe;
  repeat?: number;
  boundary?: boolean;
  offset?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const scale = MAX_PREVIEW / Math.max(recipe.tile.w, recipe.tile.h);
    const cellW = Math.max(1, Math.round(recipe.tile.w * scale));
    const cellH = Math.max(1, Math.round(recipe.tile.h * scale));
    const width = cellW * repeat;
    const height = cellH * repeat;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.aspectRatio = `${width} / ${height}`;

    const tile = document.createElement("canvas");
    tile.width = cellW;
    tile.height = cellH;
    const tileContext = tile.getContext("2d");
    if (!tileContext) return;

    const scene = buildPatternScene(recipe);
    tileContext.scale(cellW / scene.width, cellH / scene.height);
    renderScene(tileContext, scene);
    applyPostProcessing(tile, {
      grain: recipe.post.grain,
      blur: recipe.post.blur,
      seed: recipe.seed,
    });

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, height);

    const shiftX = offset ? cellW / 2 : 0;
    const shiftY = offset ? cellH / 2 : 0;

    for (let row = -1; row <= repeat; row++) {
      for (let column = -1; column <= repeat; column++) {
        context.drawImage(
          tile,
          column * cellW + shiftX,
          row * cellH + shiftY,
        );
      }
    }

    if (boundary) {
      context.strokeStyle = "rgba(198, 242, 78, 0.9)";
      context.lineWidth = 1;
      context.setLineDash([4, 4]);

      for (let i = 0; i <= repeat; i++) {
        context.beginPath();
        context.moveTo(i * cellW + 0.5, 0);
        context.lineTo(i * cellW + 0.5, height);
        context.stroke();

        context.beginPath();
        context.moveTo(0, i * cellH + 0.5);
        context.lineTo(width, i * cellH + 0.5);
        context.stroke();
      }

      context.setLineDash([]);
    }
  }, [recipe, repeat, boundary, offset]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Seamless pattern preview"
      className="w-full rounded-xl border border-border bg-muted shadow-sm"
    />
  );
}
