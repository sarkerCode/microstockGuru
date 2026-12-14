"use client";

import { ChevronLeft, ChevronRight, Dices, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { BackdropPanel } from "@/components/studio/backdrop-panel";
import { ExportPanel } from "@/components/studio/export-panel";
import { HistoryPanel } from "@/components/studio/history-panel";
import { LayerPanel } from "@/components/studio/layer-panel";
import { PaletteEditor } from "@/components/studio/palette-editor";
import { PatternCanvas } from "@/components/studio/pattern-canvas";
import { PatternControls } from "@/components/studio/pattern-controls";
import { PresetBrowser } from "@/components/studio/preset-browser";
import { SaveDesign } from "@/components/studio/save-design";
import { StudioShell } from "@/components/studio/studio-shell";
import { TunePanel } from "@/components/studio/tune-panel";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { randomRecipe } from "@/features/pattern/random-recipe";
import { decodeRecipe } from "@/recipe/codec";
import { useStudio } from "@/store/studio";

export function PatternStudio() {
  const recipe = useStudio((state) => state.recipe);
  const setRecipe = useStudio((state) => state.setRecipe);
  const nextSeed = useStudio((state) => state.nextSeed);
  const previousSeed = useStudio((state) => state.previousSeed);

  const [repeat, setRepeat] = useState(1);
  const [boundary, setBoundary] = useState(false);
  const [offset, setOffset] = useState(false);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const load = () => {
      const hash = window.location.hash;
      if (!hash.startsWith("#r=")) return;

      try {
        setRecipe(decodeRecipe(hash.slice(3)));
      } catch {
        // Ignore malformed share links.
      }
    };

    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [setRecipe]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const temporal = useStudio.temporal.getState();
      const key = event.key.toLowerCase();

      if ((event.ctrlKey || event.metaKey) && key === "z") {
        event.preventDefault();
        if (event.shiftKey) temporal.redo();
        else temporal.undo();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && key === "y") {
        event.preventDefault();
        temporal.redo();
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        useStudio.getState().nextSeed();
        return;
      }
      if (key === "e") {
        document
          .getElementById("export-panel")
          ?.scrollIntoView({ behavior: "smooth" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <StudioShell
      left={<PresetBrowser />}
      center={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-2">
            <div className="flex items-center gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                onClick={previousSeed}
                aria-label="Previous seed"
              >
                <ChevronLeft />
              </Button>
              <span className="min-w-32 px-1 text-center font-mono text-xs">
                {recipe.seed}
              </span>
              <Button
                size="icon-sm"
                variant="outline"
                onClick={nextSeed}
                aria-label="Next seed"
              >
                <ChevronRight />
              </Button>
            </div>

            <div className="flex items-center gap-1">
              {[1, 2, 3].map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={repeat === value ? "default" : "outline"}
                  onClick={() => setRepeat(value)}
                >
                  {value}×{value}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Zoom out"
                onClick={() => setZoom((value) => Math.max(50, value - 25))}
              >
                <Minus />
              </Button>
              <span className="w-10 text-center font-mono text-xs">{zoom}%</span>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Zoom in"
                onClick={() => setZoom((value) => Math.min(200, value + 25))}
              >
                <Plus />
              </Button>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5">
                <Switch
                  aria-label="Toggle tile boundary"
                  checked={boundary}
                  onCheckedChange={setBoundary}
                />
                Boundary
              </label>
              <label className="flex items-center gap-1.5">
                <Switch
                  aria-label="Toggle half-offset preview"
                  checked={offset}
                  onCheckedChange={setOffset}
                />
                Half offset
              </label>
            </div>
          </div>

          <div className="overflow-auto rounded-xl">
            <div style={{ width: `${zoom}%` }} className="min-w-[240px]">
              <PatternCanvas
                recipe={recipe}
                repeat={repeat}
                boundary={boundary}
                offset={offset}
              />
            </div>
          </div>

          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {recipe.tile.w}×{recipe.tile.h} px · {recipe.symmetry.toUpperCase()}
            </span>
            <span>
              {recipe.layers.length} layer
              {recipe.layers.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      }
      right={
        <div className="space-y-3">
          <Button
            className="w-full"
            variant="secondary"
            onClick={() =>
              setRecipe(
                randomRecipe(
                  recipe,
                  `surprise-${Math.floor(Math.random() * 1_000_000)}`,
                ),
              )
            }
          >
            <Dices /> Random variant
          </Button>
          <PatternControls />
          <BackdropPanel />
          <PaletteEditor
            palette={recipe.palette}
            seed={recipe.seed}
            onChange={(palette) => setRecipe({ ...recipe, palette })}
          />
          <TunePanel />
          <LayerPanel />
          <HistoryPanel />
          <SaveDesign />
          <ExportPanel />
        </div>
      }
    />
  );
}
