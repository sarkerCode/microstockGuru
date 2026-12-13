"use client";

import { SliderRow } from "@/components/studio/slider-row";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStudio } from "@/store/studio";

const TYPES = [
  { value: "none", label: "None" },
  { value: "grid", label: "Vertical grid" },
  { value: "gingham", label: "Gingham" },
  { value: "dots", label: "Dots" },
  { value: "waves", label: "Line waves" },
];

export function BackdropPanel() {
  const recipe = useStudio((state) => state.recipe);
  const addLayer = useStudio((state) => state.addLayer);
  const updateLayer = useStudio((state) => state.updateLayer);
  const removeLayer = useStudio((state) => state.removeLayer);

  const backdrop = recipe.layers.find((layer) => layer.kind === "grid");
  const type = String(backdrop?.params.backdrop ?? "none");
  const density = Number(backdrop?.params.density ?? 12);
  const strength = Number(backdrop?.params.strength ?? 45);
  const color = String(
    backdrop?.params.color ?? recipe.palette[1] ?? "#000000",
  );

  const setType = (next: string | null) => {
    const value = next ?? "none";

    if (value === "none") {
      if (backdrop) removeLayer(backdrop.id);
      return;
    }

    if (backdrop) {
      updateLayer(backdrop.id, {
        params: { ...backdrop.params, backdrop: value },
      });
    } else {
      addLayer({
        id: "backdrop",
        name: "Backdrop",
        kind: "grid",
        params: { backdrop: value, density, strength, color },
      });
    }
  };

  const setParam = (key: string, value: unknown) => {
    if (!backdrop) return;
    updateLayer(backdrop.id, {
      params: { ...backdrop.params, [key]: value },
    });
  };

  return (
    <section className="space-y-3 rounded-xl border bg-card p-3">
      <h2 className="text-sm font-semibold">Backdrop</h2>

      <div className="space-y-2">
        <Label className="text-xs">Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger aria-label="Backdrop type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {type !== "none" ? (
        <>
          <SliderRow
            label="Density"
            value={density}
            min={4}
            max={40}
            onChange={(value) => setParam("density", value)}
          />
          <SliderRow
            label="Strength"
            value={strength}
            min={0}
            max={100}
            onChange={(value) => setParam("strength", value)}
          />
          <div className="flex items-center justify-between">
            <Label className="text-xs">Color</Label>
            <Input
              type="color"
              aria-label="Backdrop color"
              value={color}
              onChange={(event) => setParam("color", event.target.value)}
              className="h-8 w-12 p-1"
            />
          </div>
        </>
      ) : null}
    </section>
  );
}
