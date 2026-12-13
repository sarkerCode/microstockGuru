"use client";

import { Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildPatternScene } from "@/features/pattern/build-scene";
import { PRESETS } from "@/recipe/presets";
import type { Recipe } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";
import { useStudio } from "@/store/studio";

const FAVORITES_KEY = "microstockguru:favorites";

function PresetThumb({ recipe }: { recipe: Recipe }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const size = 64;
    canvas.width = size;
    canvas.height = size;

    const scene = buildPatternScene(recipe);
    context.clearRect(0, 0, size, size);
    context.save();
    context.scale(size / scene.width, size / scene.height);
    renderScene(context, scene);
    context.restore();
  }, [recipe]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="size-12 shrink-0 rounded-md border bg-muted"
    />
  );
}

export function PresetBrowser() {
  const setRecipe = useStudio((state) => state.setRecipe);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [favorites, setFavorites] = useState<string[]>([]);

  /* eslint-disable react-hooks/set-state-in-effect -- localStorage is only available after mount */
  useEffect(() => {
    try {
      setFavorites(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]"));
    } catch {
      setFavorites([]);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((value) => value !== id)
      : [...favorites, id];
    setFavorites(next);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  const categories = [
    "All",
    "Favorites",
    ...Array.from(new Set(PRESETS.map((preset) => preset.category))),
  ];

  const list = PRESETS.filter((preset) => {
    const inCategory =
      category === "All" ||
      (category === "Favorites"
        ? favorites.includes(preset.id)
        : preset.category === category);
    return (
      inCategory &&
      preset.name.toLowerCase().includes(query.trim().toLowerCase())
    );
  });

  return (
    <section className="space-y-3 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Styles</h2>
        <span className="font-mono text-xs text-muted-foreground">
          {PRESETS.length}
        </span>
      </div>

      <Input
        placeholder="Search styles…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-8"
      />

      <div className="flex flex-wrap gap-1">
        {categories.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={category === value ? "default" : "outline"}
            className="h-6 px-2 text-[11px]"
            onClick={() => setCategory(value)}
          >
            {value}
          </Button>
        ))}
      </div>

      <ul className="max-h-[520px] space-y-1 overflow-y-auto pr-1">
        {list.map((preset) => (
          <li key={preset.id} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRecipe(preset.recipe)}
              className="flex flex-1 items-center gap-2 rounded-md p-1 text-left text-xs hover:bg-accent"
            >
              <PresetThumb recipe={preset.recipe} />
              <span className="min-w-0">
                <span className="block truncate font-medium">{preset.name}</span>
                <span className="block text-[10px] text-muted-foreground">
                  {preset.category}
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label={
                favorites.includes(preset.id)
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              onClick={() => toggleFavorite(preset.id)}
              className="p-1 text-muted-foreground hover:text-primary"
            >
              <Star
                className={`size-3.5 ${favorites.includes(preset.id) ? "fill-primary text-primary" : ""}`}
              />
            </button>
          </li>
        ))}
        {list.length === 0 ? (
          <li className="p-2 text-xs text-muted-foreground">No styles found.</li>
        ) : null}
      </ul>
    </section>
  );
}
