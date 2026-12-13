"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { LAYOUTS, LAYOUT_IDS } from "@/engine/layouts";
import { MOTIFS, MOTIF_IDS } from "@/engine/motifs";
import {
  fitTile,
  tileRatioOk,
  type SymmetryGroup,
} from "@/engine/symmetry";
import { useStudio } from "@/store/studio";

const SYMMETRY: { value: SymmetryGroup; label: string }[] = [
  { value: "p1", label: "p1 · none" },
  { value: "p2", label: "p2 · 180°" },
  { value: "pm", label: "pm · mirror" },
  { value: "p4m", label: "p4m · square" },
  { value: "p6m", label: "p6m · hex" },
];

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span aria-hidden className="font-mono text-muted-foreground">
          {value}
        </span>
      </span>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(next) => {
          const raw = Array.isArray(next) ? next[0] : next;
          if (typeof raw === "number") onChange(raw);
        }}
      />
    </label>
  );
}

export function PatternControls() {
  const recipe = useStudio((state) => state.recipe);
  const setRecipe = useStudio((state) => state.setRecipe);
  const updateLayer = useStudio((state) => state.updateLayer);

  const layer = recipe.layers[0];
  if (!layer) return null;

  const numberParam = (key: string, fallback: number) =>
    Number(layer.params[key] ?? fallback);

  const setParam = (key: string, value: unknown) => {
    updateLayer(layer.id, { params: { ...layer.params, [key]: value } });
  };

  return (
    <section className="space-y-4 rounded-xl border bg-card p-3">
      <h2 className="text-sm font-semibold">Pattern</h2>

      <div className="space-y-2">
        <Label className="text-xs">Motif</Label>
        <Select
          value={String(layer.params.motif ?? "dots")}
          onValueChange={(value) => setParam("motif", value)}
        >
          <SelectTrigger aria-label="Motif" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {MOTIF_IDS.map((id) => (
              <SelectItem key={id} value={id}>
                {MOTIFS[id].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Layout</Label>
        <Select
          value={String(layer.params.layout ?? "scatter")}
          onValueChange={(value) => setParam("layout", value)}
        >
          <SelectTrigger aria-label="Layout" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LAYOUT_IDS.map((id) => (
              <SelectItem key={id} value={id}>
                {LAYOUTS[id].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <SliderRow
        label="Count"
        value={numberParam("count", 24)}
        min={1}
        max={80}
        onChange={(value) => setParam("count", value)}
      />
      <SliderRow
        label="Size"
        value={numberParam("size", 120)}
        min={20}
        max={400}
        onChange={(value) => setParam("size", value)}
      />
      <SliderRow
        label="Rotation spread"
        value={numberParam("rotationSpread", 100)}
        min={0}
        max={100}
        onChange={(value) => setParam("rotationSpread", value)}
      />
      <SliderRow
        label="Jitter"
        value={numberParam("jitter", 0)}
        min={0}
        max={100}
        onChange={(value) => setParam("jitter", value)}
      />
      <SliderRow
        label="Outline"
        value={numberParam("outlineWidth", 0)}
        min={0}
        max={12}
        onChange={(value) => setParam("outlineWidth", value)}
      />

      <div className="space-y-2">
        <Label className="text-xs">Symmetry</Label>
        <Select
          value={recipe.symmetry}
          onValueChange={(value) =>
            setRecipe({
              ...recipe,
              symmetry: value as SymmetryGroup,
            })
          }
        >
          <SelectTrigger aria-label="Symmetry" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SYMMETRY.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!tileRatioOk(recipe.symmetry, recipe.tile.w, recipe.tile.h) ? (
          <div className="rounded-md border border-dashed p-2 text-xs text-muted-foreground">
            {recipe.symmetry} needs a{" "}
            {recipe.symmetry === "p4m" ? "square" : "1:√3"} tile.
            <Button
              size="sm"
              variant="link"
              className="h-auto px-1"
              onClick={() => {
                const fitted = fitTile(
                  recipe.symmetry,
                  recipe.tile.w,
                  recipe.tile.h,
                );
                setRecipe({
                  ...recipe,
                  tile: { w: fitted.width, h: fitted.height },
                });
              }}
            >
              Fit tile
            </Button>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-[1fr_auto] items-end gap-2">
        <div className="space-y-2">
          <Label className="text-xs">Background</Label>
          <Select
            value={recipe.background.type}
            onValueChange={(value) =>
              setRecipe({
                ...recipe,
                background: {
                  ...recipe.background,
                  type: value === "transparent" ? "transparent" : "solid",
                },
              })
            }
          >
            <SelectTrigger aria-label="Background type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="solid">Solid</SelectItem>
              <SelectItem value="transparent">Transparent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Input
          type="color"
          aria-label="Background color"
          value={recipe.background.color}
          onChange={(event) =>
            setRecipe({
              ...recipe,
              background: { ...recipe.background, color: event.target.value },
            })
          }
          className="h-9 w-12 p-1"
        />
      </div>
    </section>
  );
}
