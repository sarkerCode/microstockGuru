"use client";

import { SliderRow } from "@/components/studio/slider-row";
import { Button } from "@/components/ui/button";
import { useStudio } from "@/store/studio";

const FIELDS = [
  { key: "hue", label: "Hue", min: -180, max: 180 },
  { key: "saturation", label: "Saturation", min: -100, max: 100 },
  { key: "contrast", label: "Contrast", min: -100, max: 100 },
  { key: "brightness", label: "Brightness", min: -100, max: 100 },
] as const;

export function TunePanel() {
  const recipe = useStudio((state) => state.recipe);
  const update = useStudio((state) => state.update);

  return (
    <section className="space-y-3 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Tune</h2>
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            update({
              tune: { hue: 0, saturation: 0, contrast: 0, brightness: 0 },
            })
          }
        >
          Reset
        </Button>
      </div>

      {FIELDS.map((field) => (
        <SliderRow
          key={field.key}
          label={field.label}
          value={recipe.tune[field.key]}
          min={field.min}
          max={field.max}
          onChange={(value) =>
            update({ tune: { ...recipe.tune, [field.key]: value } })
          }
        />
      ))}
    </section>
  );
}
