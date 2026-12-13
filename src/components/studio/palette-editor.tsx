"use client";

import { Lock, Unlock } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createRng } from "@/engine/rng";
import { randomPalette } from "@/engine/palette";
import { useStudio } from "@/store/studio";

export function PaletteEditor() {
  const recipe = useStudio((state) => state.recipe);
  const setRecipe = useStudio((state) => state.setRecipe);
  const [locked, setLocked] = useState<Set<number>>(new Set());
  const [nonce, setNonce] = useState(0);

  const setColor = (index: number, color: string) => {
    setRecipe({
      ...recipe,
      palette: recipe.palette.map((value, i) => (i === index ? color : value)),
    });
  };

  const toggleLock = (index: number) => {
    setLocked((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const shuffle = () => {
    const lockedColors = recipe.palette.filter((_, index) => locked.has(index));
    const next = randomPalette(
      createRng(`${recipe.seed}-${nonce}`),
      lockedColors,
    );
    setRecipe({ ...recipe, palette: next });
    setNonce((value) => value + 1);
  };

  const addColor = () => {
    if (recipe.palette.length >= 12) return;
    setRecipe({ ...recipe, palette: [...recipe.palette, "#ffffff"] });
  };

  const removeColor = (index: number) => {
    if (recipe.palette.length <= 1) return;
    setRecipe({
      ...recipe,
      palette: recipe.palette.filter((_, i) => i !== index),
    });
    setLocked(new Set());
  };

  return (
    <section className="space-y-3 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Palette</h2>
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={shuffle}>
            Shuffle
          </Button>
          <Button size="sm" variant="ghost" onClick={addColor}>
            + Color
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {recipe.palette.map((color, index) => (
          <div key={`${color}-${index}`} className="group relative">
            <Input
              type="color"
              aria-label={`Color ${index + 1}`}
              value={color}
              onChange={(event) => setColor(index, event.target.value)}
              className="h-10 w-14 cursor-pointer p-1"
            />
            <button
              type="button"
              aria-label={
                locked.has(index) ? "Unlock color" : "Lock color"
              }
              onClick={() => toggleLock(index)}
              className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full border bg-background text-muted-foreground shadow-sm"
            >
              {locked.has(index) ? (
                <Lock className="size-3" />
              ) : (
                <Unlock className="size-3" />
              )}
            </button>
            {index > 0 ? (
              <button
                type="button"
                aria-label="Remove color"
                onClick={() => removeColor(index)}
                className="absolute -bottom-1.5 -right-1.5 hidden size-5 place-items-center rounded-full border bg-background text-xs text-muted-foreground shadow-sm group-hover:grid"
              >
                ×
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        {locked.size} locked · {recipe.palette.length} colors
      </p>
    </section>
  );
}
