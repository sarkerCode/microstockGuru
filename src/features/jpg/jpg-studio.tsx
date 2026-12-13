"use client";

import {
  Dices,
  Download,
  Loader2,
  Redo2,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { PaletteEditor } from "@/components/studio/palette-editor";
import { SliderRow } from "@/components/studio/slider-row";
import { StudioShell } from "@/components/studio/studio-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { checkExport } from "@/config/marketplace";
import {
  JPG_STYLES,
  JPG_STYLE_IDS,
  type JpgStyleId,
} from "@/engine/jpg/styles";
import { buildJpgScene, type JpgSettings } from "@/features/jpg/build-scene";
import { downloadBlob } from "@/lib/download";
import { planSize, setJpegDpi, setPngDpi } from "@/lib/export";
import { applyJpgFinish } from "@/lib/jpg/effects";
import { renderScene } from "@/renderers/canvas";
import { renderSvg } from "@/renderers/svg";
import { useJpg, type JpgEffects } from "@/store/jpg";

const SHAPES = {
  "1:1": 1,
  "4:5": 0.8,
  "16:9": 16 / 9,
  "9:16": 9 / 16,
  "3:2": 1.5,
  "2:3": 2 / 3,
  "3:4": 0.75,
  "4:3": 4 / 3,
} as const;

const LONG_SIDES = [2000, 4000, 6000];
const FORMATS = [
  { id: "jpg", label: "JPEG" },
  { id: "png", label: "PNG" },
  { id: "svg", label: "SVG" },
] as const;
type Format = (typeof FORMATS)[number]["id"];
type PreviewBackground = "checker" | "white" | "black" | "dark";

function nextSeed(seed: string) {
  const match = seed.match(/^(.*-)(\d+)$/);
  if (!match) return `${seed}-2`;
  return `${match[1]}${Number(match[2]) + 1}`;
}

function JpgPreview({
  settings,
  effects,
  seed,
  background,
  zoom,
}: {
  settings: JpgSettings;
  effects: JpgEffects;
  seed: string;
  background: PreviewBackground;
  zoom: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = settings.width * dpr;
    canvas.height = settings.height * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, settings.width, settings.height);

    renderScene(context, buildJpgScene(settings));
    applyJpgFinish(canvas, { ...effects, seed });
  }, [settings, effects, seed]);

  const checker =
    background === "checker"
      ? {
          backgroundImage:
            "repeating-conic-gradient(#d4d4d8 0% 25%, #ffffff 0% 50%)",
          backgroundSize: "16px 16px",
        }
      : undefined;
  const tone =
    background === "white"
      ? "bg-white"
      : background === "black"
        ? "bg-black"
        : background === "dark"
          ? "bg-[#14181d]"
          : "";

  return (
    <div
      className={`mx-auto overflow-auto rounded-xl border ${tone}`}
      style={checker}
    >
      <canvas
        ref={ref}
        role="img"
        aria-label="JPG background preview"
        className="mx-auto block"
        style={{
          width: settings.width * zoom,
          height: settings.height * zoom,
          maxWidth: "100%",
        }}
      />
    </div>
  );
}

function VariantThumb({
  settings,
  seed,
  onPick,
}: {
  settings: JpgSettings;
  seed: string;
  onPick: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const width = 96;
    const height = Math.max(
      24,
      Math.round(width / (settings.width / settings.height)),
    );
    canvas.width = width;
    canvas.height = height;

    const scene = buildJpgScene({ ...settings, seed, width, height });
    context.clearRect(0, 0, width, height);
    context.save();
    context.scale(width / scene.width, height / scene.height);
    renderScene(context, scene);
    context.restore();
  }, [settings, seed]);

  return (
    <button
      type="button"
      onClick={onPick}
      aria-label={`Use variant ${seed}`}
      className="overflow-hidden rounded-md border transition-shadow hover:ring-2 hover:ring-ring"
    >
      <canvas ref={ref} aria-hidden className="block" />
    </button>
  );
}

export function JpgStudio() {
  const state = useJpg();
  const {
    style,
    seed,
    palette,
    look,
    effects,
    shape,
    custom,
    longSide,
    transparent,
    quality,
    set,
    surprise,
    reset,
  } = state;

  const [format, setFormat] = useState<Format>("jpg");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [previewBackground, setPreviewBackground] =
    useState<PreviewBackground>("dark");
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const ratio =
    shape === "custom"
      ? Math.max(0.1, custom.w / custom.h)
      : SHAPES[shape];

  const dims = useMemo(() => {
    const max = 360;
    return ratio >= 1
      ? { width: max, height: Math.round(max / ratio) }
      : { width: Math.round(max * ratio), height: max };
  }, [ratio]);

  const settings: JpgSettings = useMemo(
    () => ({
      style,
      seed,
      palette,
      width: dims.width,
      height: dims.height,
      look,
      transparent,
    }),
    [style, seed, palette, dims, look, transparent],
  );

  const planned = useMemo(
    () => planSize({ width: ratio * 1000, height: 1000, longSide, minMP: 4.2 }),
    [ratio, longSide],
  );

  const categories = [
    "All",
    ...Array.from(new Set(JPG_STYLE_IDS.map((id) => JPG_STYLES[id].category))),
  ];

  const styles = JPG_STYLE_IDS.filter((id) => {
    const value = query.trim().toLowerCase();
    const matchesQuery =
      !value ||
      JPG_STYLES[id].label.toLowerCase().includes(value) ||
      JPG_STYLES[id].category.toLowerCase().includes(value);
    return (
      matchesQuery && (category === "All" || JPG_STYLES[id].category === category)
    );
  });

  const baseSeed = seed.replace(/-v\d+$/, "");

  const exportDesign = async () => {
    setBusy(true);
    setMessage("");

    try {
      const plan = planSize({
        width: ratio * 1000,
        height: 1000,
        longSide,
        minMP: 4.2,
      });

      if (format === "svg") {
        const svg = renderSvg(
          buildJpgScene({ ...settings, width: plan.width, height: plan.height }),
        );
        const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
        downloadBlob(blob, `microstockguru-jpg-${seed}.svg`);
        setMessage(
          `${(blob.size / 1024).toFixed(1)} KB · grain and vignette omitted from SVG`,
        );
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = plan.width;
      canvas.height = plan.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");

      renderScene(
        context,
        buildJpgScene({ ...settings, width: plan.width, height: plan.height }),
      );
      applyJpgFinish(canvas, { ...effects, seed });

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
        format: format === "png" ? "png" : "jpg",
      });

      downloadBlob(blob, `microstockguru-jpg-${seed}.${format}`);
      setMessage(
        `${plan.width}×${plan.height} px · ${plan.megapixels.toFixed(1)} MP · 300 DPI · ${(blob.size / 1048576).toFixed(2)} MB · ${
          check.ok ? "Adobe Stock ready" : check.issues.join(" · ")
        }`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Export failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <StudioShell
      left={
        <section className="space-y-3 rounded-xl border bg-card p-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Styles</h2>
            <span className="font-mono text-xs text-muted-foreground">
              {JPG_STYLE_IDS.length}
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
          <ul className="max-h-[560px] space-y-1 overflow-y-auto pr-1">
            {styles.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => set({ style: id as JpgStyleId })}
                  aria-pressed={style === id}
                  className={`flex w-full items-center gap-2 rounded-md p-1.5 text-left text-xs transition-colors hover:bg-accent ${
                    style === id ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  <span
                    aria-hidden
                    className="size-8 shrink-0 rounded-md border"
                    style={{
                      background: `linear-gradient(135deg, ${palette[0]}, ${palette[2] ?? palette[1]})`,
                    }}
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {JPG_STYLES[id].label}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      {JPG_STYLES[id].category}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      }
      center={
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-2">
            <div className="flex items-center gap-1 font-mono text-xs">
              <span className="text-muted-foreground">seed</span>
              <span className="min-w-24">{seed}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Preview on</span>
              {(["checker", "white", "black", "dark"] as const).map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={previewBackground === value ? "default" : "outline"}
                  onClick={() => setPreviewBackground(value)}
                >
                  {value === "checker" ? "Check" : value}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-1 text-xs">
              {[1, 2].map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={zoom === value ? "default" : "outline"}
                  onClick={() => setZoom(value)}
                >
                  {value}×
                </Button>
              ))}
            </div>
          </div>

          <JpgPreview
            settings={settings}
            effects={effects}
            seed={seed}
            background={previewBackground}
            zoom={zoom}
          />

          <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-2">
            <Button onClick={() => set({ seed: nextSeed(seed) })}>
              Generate
            </Button>
            <Button variant="outline" onClick={surprise}>
              <Dices /> Surprise
            </Button>
            <Button variant="ghost" onClick={reset}>
              <RotateCcw /> Reset
            </Button>
            <div className="ml-auto flex gap-1">
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Undo"
                onClick={() => useJpg.temporal.getState().undo()}
              >
                <Undo2 />
              </Button>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label="Redo"
                onClick={() => useJpg.temporal.getState().redo()}
              >
                <Redo2 />
              </Button>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-2">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Variants
            </p>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((value) => (
                <VariantThumb
                  key={value}
                  settings={settings}
                  seed={`${baseSeed}-v${value}`}
                  onPick={() => set({ seed: `${baseSeed}-v${value}` })}
                />
              ))}
            </div>
          </div>
        </div>
      }
      right={
        <div className="space-y-3">
          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Variation</h2>
            <SliderRow
              label="Count"
              value={look.count}
              min={10}
              max={200}
              onChange={(value) => set({ look: { ...look, count: value } })}
            />
            <SliderRow
              label="Size"
              value={look.size}
              min={10}
              max={200}
              onChange={(value) => set({ look: { ...look, size: value } })}
            />
            <SliderRow
              label="Lines"
              value={look.lines}
              min={10}
              max={200}
              onChange={(value) => set({ look: { ...look, lines: value } })}
            />
          </section>

          <PaletteEditor
            palette={palette}
            seed={seed}
            onChange={(next) => set({ palette: next })}
          />

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Tune</h2>
            <SliderRow
              label="Hue"
              value={look.hue}
              min={-180}
              max={180}
              onChange={(value) => set({ look: { ...look, hue: value } })}
            />
            <SliderRow
              label="Saturation"
              value={look.saturation}
              min={0}
              max={200}
              onChange={(value) => set({ look: { ...look, saturation: value } })}
            />
            <SliderRow
              label="Contrast"
              value={look.contrast}
              min={-100}
              max={100}
              onChange={(value) => set({ look: { ...look, contrast: value } })}
            />
            <SliderRow
              label="Brightness"
              value={look.brightness}
              min={-100}
              max={100}
              onChange={(value) => set({ look: { ...look, brightness: value } })}
            />
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Effects</h2>
            <SliderRow
              label="Film grain"
              value={effects.grain}
              min={0}
              max={100}
              onChange={(value) =>
                set({ effects: { ...effects, grain: value } })
              }
            />
            <SliderRow
              label="Vignette"
              value={effects.vignette}
              min={0}
              max={100}
              onChange={(value) =>
                set({ effects: { ...effects, vignette: value } })
              }
            />
            <SliderRow
              label="Handmade finish"
              value={effects.handmade}
              min={0}
              max={100}
              onChange={(value) =>
                set({ effects: { ...effects, handmade: value } })
              }
            />
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Size</h2>
            <div className="space-y-2">
              <Label className="text-xs">Aspect ratio</Label>
              <Select
                value={shape}
                onValueChange={(value) =>
                  set({ shape: value as typeof shape })
                }
              >
                <SelectTrigger aria-label="Aspect ratio" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(SHAPES).map((id) => (
                    <SelectItem key={id} value={id}>
                      {id}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {shape === "custom" ? (
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  aria-label="Custom width"
                  value={custom.w}
                  onChange={(event) =>
                    set({ custom: { ...custom, w: Number(event.target.value) } })
                  }
                />
                <Input
                  type="number"
                  aria-label="Custom height"
                  value={custom.h}
                  onChange={(event) =>
                    set({ custom: { ...custom, h: Number(event.target.value) } })
                  }
                />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label className="text-xs">Long side</Label>
              <Select
                value={String(longSide)}
                onValueChange={(value) => set({ longSide: Number(value) })}
              >
                <SelectTrigger aria-label="Long side" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LONG_SIDES.map((value) => (
                    <SelectItem key={value} value={String(value)}>
                      {value} px
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>Transparent background</span>
              <Button
                size="sm"
                variant={transparent ? "default" : "outline"}
                aria-pressed={transparent}
                onClick={() => set({ transparent: !transparent })}
              >
                {transparent ? "On" : "Off"}
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {planned.width}×{planned.height} px ·{" "}
              {planned.megapixels.toFixed(1)} MP · 300 DPI
            </p>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-3">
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
            {format === "jpg" ? (
              <SliderRow
                label="Quality"
                value={quality}
                min={60}
                max={100}
                onChange={(value) => set({ quality: value })}
              />
            ) : null}
            <Button className="w-full" onClick={exportDesign} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Download />}
              Export {format.toUpperCase()}
            </Button>
            {message ? (
              <p className="break-words text-xs text-muted-foreground">
                {message}
              </p>
            ) : null}
          </section>
        </div>
      }
    />
  );
}
