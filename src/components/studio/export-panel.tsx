"use client";

import { Download, Link2, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { checkExport } from "@/config/marketplace";
import { buildPatternScene } from "@/features/pattern/build-scene";
import { downloadBlob } from "@/lib/download";
import {
  applyPostProcessing,
  planSize,
  repeatScene,
  setJpegDpi,
  setPngDpi,
} from "@/lib/export";
import { encodeRecipe } from "@/recipe/codec";
import { DEFAULT_RECIPE } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";
import { renderSvg } from "@/renderers/svg";
import { useStudio } from "@/store/studio";

const FORMATS = [
  { id: "png", label: "PNG" },
  { id: "jpg", label: "JPEG" },
  { id: "svg", label: "SVG" },
] as const;

type Format = (typeof FORMATS)[number]["id"];

const LONG_SIDES = [2000, 4000, 6000];

export function ExportPanel() {
  const recipe = useStudio((state) => state.recipe);
  const setRecipe = useStudio((state) => state.setRecipe);
  const [format, setFormat] = useState<Format>("png");
  const [longSide, setLongSide] = useState(4000);
  const [repeats, setRepeats] = useState(1);
  const [quality, setQuality] = useState(92);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const exportDesign = async () => {
    setBusy(true);
    setMessage("");

    try {
      if (format === "svg") {
        const svg = renderSvg(
          repeatScene(buildPatternScene(recipe), repeats),
        );
        const blob = new Blob([svg], {
          type: "image/svg+xml;charset=utf-8",
        });
        downloadBlob(blob, `microstockguru-${recipe.seed}.svg`);
        setMessage(
          `${(blob.size / 1024).toFixed(1)} KB · ${repeats}×${repeats} repeats · grouped, Illustrator-editable`,
        );
        return;
      }

      const plan = planSize({
        width: recipe.tile.w * repeats,
        height: recipe.tile.h * repeats,
        longSide,
      });

      const cellWidth = Math.ceil(plan.width / repeats);
      const cellHeight = Math.ceil(plan.height / repeats);

      const tile = document.createElement("canvas");
      tile.width = cellWidth;
      tile.height = cellHeight;
      const tileContext = tile.getContext("2d");
      if (!tileContext) throw new Error("Canvas is unavailable");

      tileContext.save();
      tileContext.scale(
        cellWidth / recipe.tile.w,
        cellHeight / recipe.tile.h,
      );
      renderScene(tileContext, buildPatternScene(recipe));
      tileContext.restore();
      applyPostProcessing(tile, {
        grain: recipe.post.grain,
        blur: recipe.post.blur,
        seed: recipe.seed,
      });

      const canvas = document.createElement("canvas");
      canvas.width = plan.width;
      canvas.height = plan.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");

      if (format === "jpg") {
        context.fillStyle = recipe.background.color;
        context.fillRect(0, 0, plan.width, plan.height);
      }

      for (let row = 0; row < repeats; row++) {
        for (let column = 0; column < repeats; column++) {
          context.drawImage(tile, column * cellWidth, row * cellHeight);
        }
      }

      const raw = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(
          resolve,
          format === "png" ? "image/png" : "image/jpeg",
          quality / 100,
        ),
      );
      if (!raw) throw new Error("Encoding failed at this size");

      const bytes = new Uint8Array(await raw.arrayBuffer());
      const tagged = format === "png" ? setPngDpi(bytes) : setJpegDpi(bytes);
      const buffer = new ArrayBuffer(tagged.byteLength);
      new Uint8Array(buffer).set(tagged);
      const blob = new Blob([buffer], { type: raw.type });
      const check = checkExport("adobe", {
        width: plan.width,
        height: plan.height,
        bytes: blob.size,
        format,
      });

      downloadBlob(blob, `microstockguru-${recipe.seed}.${format}`);
      setMessage(
        `${plan.width}×${plan.height} px · ${repeats}×${repeats} repeats · ${(blob.size / 1048576).toFixed(2)} MB · ${
          check.ok ? "Adobe Stock ready" : check.issues.join(" · ")
        }`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Export failed");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#r=${encodeRecipe(recipe)}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Share link copied to clipboard");
    } catch {
      setMessage(url);
    }
  };

  return (
    <section id="export-panel" className="space-y-3 rounded-xl border bg-card p-3">
      <h2 className="text-sm font-semibold">Export</h2>

      <div className="grid grid-cols-3 gap-1">
        {FORMATS.map((option) => (
          <Button
            key={option.id}
            size="sm"
            variant={format === option.id ? "default" : "outline"}
            onClick={() => setFormat(option.id)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Repeats in file</Label>
        <Select
          value={String(repeats)}
          onValueChange={(value) => setRepeats(Number(value))}
        >
          <SelectTrigger aria-label="Repeats in file" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[1, 2, 3].map((value) => (
              <SelectItem key={value} value={String(value)}>
                {value}×{value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {format !== "svg" ? (
        <div className="space-y-2">
          <Label className="text-xs">Long side (px)</Label>
          <Select
            value={String(longSide)}
            onValueChange={(value) => setLongSide(Number(value))}
          >
            <SelectTrigger aria-label="Export long side" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LONG_SIDES.map((side) => (
                <SelectItem key={side} value={String(side)}>
                  {side} px
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {format === "jpg" ? (
        <label className="block space-y-1.5">
          <span className="flex items-center justify-between text-xs">
            <span className="font-medium">Quality</span>
            <span aria-hidden className="font-mono text-muted-foreground">
              {quality}
            </span>
          </span>
          <Slider
            min={60}
            max={100}
            value={[quality]}
            onValueChange={(next) => {
              const raw = Array.isArray(next) ? next[0] : next;
              if (typeof raw === "number") setQuality(raw);
            }}
          />
        </label>
      ) : null}

      <Button className="w-full" onClick={exportDesign} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : <Download />}
        Export {format.toUpperCase()}
      </Button>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={share}>
          <Link2 /> Share
        </Button>
        <Button variant="ghost" onClick={() => setRecipe(DEFAULT_RECIPE)}>
          <RotateCcw /> Reset
        </Button>
      </div>

      {message ? (
        <p className="break-words text-xs text-muted-foreground">{message}</p>
      ) : null}
    </section>
  );
}
