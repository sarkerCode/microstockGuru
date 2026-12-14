"use client";

import { useEffect, useRef, useState } from "react";

import { ExportPanel } from "@/components/studio/export-panel";
import { PatternCanvas } from "@/components/studio/pattern-canvas";
import { SaveDesign } from "@/components/studio/save-design";
import { SliderRow } from "@/components/studio/slider-row";
import { StudioShell } from "@/components/studio/studio-shell";
import { Button } from "@/components/ui/button";
import { coordinatedSet } from "@/engine/poster/set";
import { buildPatternScene } from "@/features/pattern/build-scene";
import {
  POSTER_CATEGORIES,
  POSTER_FORMATS,
  POSTER_PRESETS,
  withFormat,
  type PosterCategory,
  type PosterPreset,
} from "@/features/poster/presets";
import type { Recipe } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";
import { useStudio } from "@/store/studio";

function PosterThumb({ recipe }: { recipe: Recipe }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const width = 48;
    const height = 64;
    canvas.width = width;
    canvas.height = height;

    const scene = buildPatternScene(recipe);
    context.clearRect(0, 0, width, height);
    context.save();
    context.scale(width / scene.width, height / scene.height);
    renderScene(context, scene);
    context.restore();
  }, [recipe]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="h-16 w-12 shrink-0 rounded-md border bg-muted"
    />
  );
}

export function PosterStudio() {
  const recipe = useStudio((state) => state.recipe);
  const setRecipe = useStudio((state) => state.setRecipe);
  const [category, setCategory] = useState<PosterCategory | "All">("All");
  const [format, setFormat] = useState(POSTER_FORMATS[0].id);
  const [setSize, setSetSize] = useState(4);
  const [posterSet, setPosterSet] = useState<Recipe[]>([]);

  const presets = POSTER_PRESETS.filter(
    (preset) => category === "All" || preset.category === category,
  );

  const applyPreset = (preset: PosterPreset) => {
    setRecipe(preset.recipe);
    setFormat(preset.format);
  };

  return (
    <StudioShell
      left={
        <div className="space-y-3">
          <section className="space-y-2 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Poster presets</h2>
            <div className="flex flex-wrap gap-1">
              {(["All", ...POSTER_CATEGORIES] as const).map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={category === value ? "default" : "outline"}
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  {value}
                </Button>
              ))}
            </div>
          </section>

          <section className="space-y-2 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Coordinated set</h2>
            <SliderRow
              label="Designs"
              value={setSize}
              min={2}
              max={8}
              onChange={setSetSize}
            />
            <Button
              className="w-full"
              size="sm"
              variant="outline"
              onClick={() => setPosterSet(coordinatedSet(recipe, setSize))}
            >
              Make set
            </Button>
            <p className="text-[11px] text-muted-foreground">
              Same palette and layout, unique variants.
            </p>
          </section>

          <ul className="space-y-2">
            {presets.map((preset) => (
              <li key={preset.id}>
                <button
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="flex w-full items-center gap-2 rounded-xl border bg-card p-2 text-left text-xs transition-colors hover:border-ring"
                >
                  <PosterThumb recipe={preset.recipe} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {preset.name}
                    </span>
                    <span className="block text-muted-foreground">
                      {preset.category} ·{" "}
                      {POSTER_FORMATS.find((item) => item.id === preset.format)
                        ?.label ?? preset.format}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      }
      center={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border bg-card p-2">
            {POSTER_FORMATS.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={format === item.id ? "default" : "outline"}
                aria-pressed={format === item.id}
                onClick={() => {
                  setFormat(item.id);
                  setRecipe(withFormat(recipe, item.id));
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <div className="grid place-items-center rounded-xl border bg-card p-4">
            <PatternCanvas recipe={recipe} />
          </div>

          {posterSet.length > 0 ? (
            <div className="space-y-2 rounded-xl border bg-card p-3">
              <p className="text-xs font-medium">
                Coordinated set ({posterSet.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {posterSet.map((variant) => (
                  <button
                    key={variant.seed}
                    type="button"
                    onClick={() => setRecipe(variant)}
                    aria-label={`Open ${variant.meta.name}`}
                    className="rounded-md border p-1 transition-colors hover:border-ring"
                  >
                    <PosterThumb recipe={variant} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <p className="text-center text-xs text-muted-foreground">
            {recipe.meta.name} · {recipe.tile.w}×{recipe.tile.h}
          </p>
        </div>
      }
      right={
        <div className="space-y-3">
          <SaveDesign />
          <ExportPanel />
        </div>
      }
    />
  );
}
