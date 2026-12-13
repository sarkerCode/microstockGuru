"use client";

import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useStudio } from "@/store/studio";

export function LayerPanel() {
  const layers = useStudio((state) => state.recipe.layers);
  const addLayer = useStudio((state) => state.addLayer);
  const duplicateLayer = useStudio((state) => state.duplicateLayer);
  const removeLayer = useStudio((state) => state.removeLayer);
  const reorderLayer = useStudio((state) => state.reorderLayer);
  const toggleLayer = useStudio((state) => state.toggleLayer);
  const updateLayer = useStudio((state) => state.updateLayer);

  const add = () => {
    const source = layers[layers.length - 1];
    addLayer({
      id: `layer-${crypto.randomUUID().slice(0, 8)}`,
      name: `Layer ${layers.length + 1}`,
      kind: source?.kind ?? "motif",
      params: { ...(source?.params ?? {}) },
    });
  };

  return (
    <section className="space-y-2 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Layers</h2>
        <Button size="sm" variant="outline" onClick={add} aria-label="Add layer">
          <Plus /> Add
        </Button>
      </div>

      <ul className="space-y-1.5">
        {[...layers].reverse().map((layer) => (
          <li
            key={layer.id}
            className="space-y-1.5 rounded-lg border bg-background/60 p-2"
          >
            <div className="flex items-center gap-1">
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label={layer.visible ? "Hide layer" : "Show layer"}
                onClick={() => toggleLayer(layer.id, "visible")}
              >
                {layer.visible ? <Eye /> : <EyeOff />}
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label={layer.locked ? "Unlock layer" : "Lock layer"}
                onClick={() => toggleLayer(layer.id, "locked")}
              >
                {layer.locked ? <Lock /> : <Unlock />}
              </Button>

              <span className="min-w-0 flex-1 truncate text-xs font-medium">
                {layer.name}
              </span>

              <Button
                size="icon-xs"
                variant="ghost"
                aria-label="Move layer up"
                onClick={() => reorderLayer(layer.id, 1)}
              >
                <ArrowUp />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label="Move layer down"
                onClick={() => reorderLayer(layer.id, -1)}
              >
                <ArrowDown />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label="Duplicate layer"
                onClick={() => duplicateLayer(layer.id)}
              >
                <Copy />
              </Button>
              <Button
                size="icon-xs"
                variant="ghost"
                aria-label="Delete layer"
                disabled={layers.length <= 1}
                onClick={() => removeLayer(layer.id)}
              >
                <Trash2 />
              </Button>
            </div>

            <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="w-12">Opacity</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(layer.opacity * 100)}
                aria-label={`Opacity for ${layer.name}`}
                onChange={(event) =>
                  updateLayer(layer.id, {
                    opacity: Number(event.target.value) / 100,
                  })
                }
                className="h-1 flex-1 accent-primary"
              />
              <span aria-hidden className="w-8 text-right font-mono">
                {Math.round(layer.opacity * 100)}%
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
