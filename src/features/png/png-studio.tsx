"use client";

import { Dices, Download, Loader2, RotateCcw, Star } from "lucide-react";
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
import { sceneBounds } from "@/engine/bounds";
import { PALETTE_PRESETS } from "@/engine/palette";
import {
  PNG_MODES,
  PNG_MODE_IDS,
  type PngLook,
  type PngModeId,
} from "@/engine/png/modes";
import { buildPngScene } from "@/features/png/build-scene";
import { downloadBlob } from "@/lib/download";
import { applyPostProcessing, planSize, setPngDpi } from "@/lib/export";
import { keyImage, type KeyOptions } from "@/lib/png/key";
import { padBox, type Box } from "@/lib/png/trim";
import { renderScene } from "@/renderers/canvas";

const SHAPES = {
  "1:1": { label: "1:1", ratio: 1 },
  "4:5": { label: "4:5", ratio: 0.8 },
  "16:9": { label: "16:9", ratio: 16 / 9 },
  "9:16": { label: "9:16", ratio: 9 / 16 },
  "3:2": { label: "3:2", ratio: 1.5 },
  "2:3": { label: "2:3", ratio: 2 / 3 },
  "3:4": { label: "3:4", ratio: 0.75 },
  "4:3": { label: "4:3", ratio: 4 / 3 },
} as const;

type ShapeId = keyof typeof SHAPES | "custom";
type PreviewBackground = "checker" | "white" | "black" | "dark";
type ExportBackground = "transparent" | "black" | "white" | "sideBySide";

const LONG_SIDES = [2000, 4000, 8000];

const PNG_PRESETS: {
  name: string;
  key: Partial<KeyOptions>;
  fit?: "trim" | "full" | "square";
  padding?: number;
}[] = [
  {
    name: "Clean overlay",
    key: { method: "smart", cleanup: 4, density: 100, opacity: 100, colorMode: "orig", fade: 0 },
    fit: "full",
  },
  { name: "Haze-free", key: { method: "smart", cleanup: 18, density: 110, opacity: 100 } },
  { name: "Dense glow", key: { method: "smart", cleanup: 6, density: 165, opacity: 100 } },
  {
    name: "Solid objects",
    key: { method: "hard", cleanup: 22, density: 100, opacity: 100 },
    fit: "trim",
    padding: 3,
  },
  { name: "White overlay", key: { method: "smart", cleanup: 6, density: 125, colorMode: "white" } },
  { name: "Black overlay", key: { method: "smart", cleanup: 6, density: 125, colorMode: "black" } },
  { name: "Faded edges", key: { fade: 12 } },
  { name: "Isolated element", key: { fade: 5 }, fit: "trim", padding: 5 },
];

function nextSeed(seed: string) {
  const match = seed.match(/^(.*-)(\d+)$/);
  if (!match) return `${seed}-2`;
  return `${match[1]}${Number(match[2]) + 1}`;
}

function PngPreview({
  settings,
  keyOptions,
  finishGrain,
  background,
  zoom,
}: {
  settings: Parameters<typeof buildPngScene>[0];
  keyOptions: KeyOptions;
  finishGrain: number;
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

    renderScene(context, buildPngScene(settings));

    const image = context.getImageData(0, 0, settings.width, settings.height);
    keyImage(image, keyOptions);
    context.putImageData(image, 0, 0);

    if (finishGrain > 0) {
      applyPostProcessing(canvas, {
        grain: finishGrain,
        blur: 0,
        seed: settings.seed,
      });
    }
  }, [settings, keyOptions, finishGrain]);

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
        aria-label="PNG asset preview"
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

type SavedPreset = {
  name: string;
  key: Partial<KeyOptions>;
  fit: "trim" | "full" | "square";
  padding: number;
};

const CUSTOM_PRESETS_KEY = "microstockguru:png-presets";
const FAVORITE_MODES_KEY = "microstockguru:png-favorites";

export function PngStudio() {
  const [mode, setMode] = useState<PngModeId>("bokeh");
  const [seed, setSeed] = useState("png-1");
  const [query, setQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<"all" | "favorites">("all");
  const [favoriteModes, setFavoriteModes] = useState<string[]>([]);
  const [customPresets, setCustomPresets] = useState<SavedPreset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [palette, setPalette] = useState<string[]>([
    "#0b0d10",
    "#f5f5f2",
    "#c6f24e",
    "#f59e0b",
    "#fb7185",
  ]);
  const [look, setLook] = useState<PngLook>({
    amount: 100,
    size: 100,
    hue: 0,
    colorStrength: 100,
  });
  const [shape, setShape] = useState<ShapeId>("3:2");
  const [custom, setCustom] = useState({ w: 900, h: 600 });
  const [keyOptions, setKeyOptions] = useState<KeyOptions>({
    method: "smart",
    cleanup: 4,
    density: 100,
    opacity: 100,
    colorMode: "orig",
    customColor: "#ffffff",
    fade: 0,
  });
  const [fit, setFit] = useState<"trim" | "full" | "square">("trim");
  const [padding, setPadding] = useState(4);
  const [longSide, setLongSide] = useState(4000);
  const [exportBackground, setExportBackground] =
    useState<ExportBackground>("transparent");
  const [previewBackground, setPreviewBackground] =
    useState<PreviewBackground>("checker");
  const [finishGrain, setFinishGrain] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      setCustomPresets(
        JSON.parse(localStorage.getItem(CUSTOM_PRESETS_KEY) ?? "[]"),
      );
    } catch {
      setCustomPresets([]);
    }
    try {
      setFavoriteModes(
        JSON.parse(localStorage.getItem(FAVORITE_MODES_KEY) ?? "[]"),
      );
    } catch {
      setFavoriteModes([]);
    }
  }, []);

  const ratio =
    shape === "custom"
      ? Math.max(0.1, custom.w / custom.h)
      : SHAPES[shape].ratio;

  const previewDims = useMemo(() => {
    const max = 360;
    return ratio >= 1
      ? { width: max, height: Math.round(max / ratio) }
      : { width: Math.round(max * ratio), height: max };
  }, [ratio]);

  const settings = useMemo(
    () => ({
      mode,
      seed,
      palette,
      width: previewDims.width,
      height: previewDims.height,
      look,
    }),
    [mode, seed, palette, previewDims, look],
  );

  const planned = useMemo(
    () =>
      planSize({
        width: ratio * 1000,
        height: 1000,
        longSide,
        minMP: 4.2,
      }),
    [ratio, longSide],
  );

  const contentEstimate = useMemo(() => {
    const bounds = sceneBounds(buildPngScene(settings));
    if (!bounds) return null;

    const scaleToExport = longSide / Math.max(settings.width, settings.height);
    const width = Math.round(bounds.w * scaleToExport);
    const height = Math.round(bounds.h * scaleToExport);

    return { width, height, megapixels: (width * height) / 1e6 };
  }, [settings, longSide]);

  const visibleModes = PNG_MODE_IDS.filter((id) => {
    if (modeFilter === "favorites" && !favoriteModes.includes(id)) return false;
    const value = query.trim().toLowerCase();
    return (
      !value ||
      PNG_MODES[id].label.toLowerCase().includes(value) ||
      PNG_MODES[id].category.toLowerCase().includes(value)
    );
  });

  const surprise = () => {
    setMode(PNG_MODE_IDS[Math.floor(Math.random() * PNG_MODE_IDS.length)]);
    const preset =
      PALETTE_PRESETS[Math.floor(Math.random() * PALETTE_PRESETS.length)];
    setPalette(preset.colors);
    setSeed(`png-${Math.floor(Math.random() * 1_000_000)}`);
    setLook({
      amount: Math.round(60 + Math.random() * 120),
      size: Math.round(60 + Math.random() * 120),
      hue: Math.round(Math.random() * 360 - 180),
      colorStrength: Math.round(60 + Math.random() * 100),
    });
  };

  const toggleFavoriteMode = (id: string) => {
    const next = favoriteModes.includes(id)
      ? favoriteModes.filter((value) => value !== id)
      : [...favoriteModes, id];
    setFavoriteModes(next);
    localStorage.setItem(FAVORITE_MODES_KEY, JSON.stringify(next));
  };

  const applyPreset = (preset: SavedPreset) => {
    setKeyOptions({ ...keyOptions, ...preset.key });
    setFit(preset.fit);
    setPadding(preset.padding);
  };

  const saveCustomPreset = () => {
    const name = presetName.trim() || `My preset ${customPresets.length + 1}`;
    const next = [
      ...customPresets,
      { name, key: { ...keyOptions }, fit, padding },
    ];
    setCustomPresets(next);
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(next));
    setPresetName("");
  };

  const reset = () => {
    setMode("bokeh");
    setSeed("png-1");
    setPalette(["#0b0d10", "#f5f5f2", "#c6f24e", "#f59e0b", "#fb7185"]);
    setLook({ amount: 100, size: 100, hue: 0, colorStrength: 100 });
    setKeyOptions({
      method: "smart",
      cleanup: 4,
      density: 100,
      opacity: 100,
      colorMode: "orig",
      customColor: "#ffffff",
      fade: 0,
    });
    setFit("trim");
    setPadding(4);
    setFinishGrain(0);
    setMessage("");
  };

  const exportPng = async () => {
    setBusy(true);
    setMessage("");

    try {
      const base = planSize({
        width: ratio * 1000,
        height: 1000,
        longSide,
        minMP: 4.2,
      });

      const renderKeyed = (width: number, height: number) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas is unavailable");

        renderScene(
          context,
          buildPngScene({ ...settings, width, height }),
        );

        const image = context.getImageData(0, 0, width, height);
        const stats = keyImage(image, keyOptions);
        context.putImageData(image, 0, 0);

        if (finishGrain > 0 && exportBackground !== "transparent") {
          applyPostProcessing(canvas, {
            grain: finishGrain,
            blur: 0,
            seed,
          });
        }

        return { canvas, stats };
      };

      let { canvas, stats } = renderKeyed(base.width, base.height);

      const boxFor = (bounds: Box | null): Box =>
        fit === "full" || !bounds
          ? { x: 0, y: 0, w: canvas.width, h: canvas.height }
          : padBox(bounds, padding, fit === "square");

      let box = boxFor(stats.bounds);
      let attempts = 0;

      while ((box.w * box.h) / 1e6 < 4.2 && attempts < 2) {
        const factor = Math.sqrt(4.2 / ((box.w * box.h) / 1e6));
        const width = Math.min(14000, Math.round(canvas.width * factor));
        const height = Math.min(14000, Math.round(canvas.height * factor));
        ({ canvas, stats } = renderKeyed(width, height));
        box = boxFor(stats.bounds);
        attempts++;
      }

      const cropped = document.createElement("canvas");
      cropped.width = box.w;
      cropped.height = box.h;
      const croppedContext = cropped.getContext("2d");
      if (!croppedContext) throw new Error("Canvas is unavailable");

      if (exportBackground === "black" || exportBackground === "white") {
        croppedContext.fillStyle =
          exportBackground === "black" ? "#000000" : "#ffffff";
        croppedContext.fillRect(0, 0, box.w, box.h);
      }
      croppedContext.drawImage(canvas, -box.x, -box.y);

      let output = cropped;
      if (exportBackground === "sideBySide") {
        output = document.createElement("canvas");
        output.width = box.w * 2;
        output.height = box.h;
        const context = output.getContext("2d");
        if (!context) throw new Error("Canvas is unavailable");
        context.drawImage(cropped, 0, 0);
        context.fillStyle = "#000000";
        context.fillRect(box.w, 0, box.w, box.h);
        context.drawImage(cropped, box.w, 0);
      }

      const raw = await new Promise<Blob | null>((resolve) =>
        output.toBlob(resolve, "image/png"),
      );
      if (!raw) throw new Error("Encoding failed at this size");

      const bytes = new Uint8Array(await raw.arrayBuffer());
      const tagged = setPngDpi(bytes);
      const buffer = new ArrayBuffer(tagged.byteLength);
      new Uint8Array(buffer).set(tagged);
      const blob = new Blob([buffer], { type: "image/png" });

      const check = checkExport("adobe", {
        width: output.width,
        height: output.height,
        bytes: blob.size,
        format: "png",
      });

      downloadBlob(blob, `microstockguru-png-${seed}.png`);
      setMessage(
        `${output.width}×${output.height} px · ${((output.width * output.height) / 1e6).toFixed(1)} MP · 300 DPI · ${(blob.size / 1048576).toFixed(2)} MB · ${
          check.ok ? "Adobe Stock ready" : check.issues.join(" · ")
        }`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Export failed");
    } finally {
      setBusy(false);
    }
  };

  const adobeChecks = [
    {
      label: "Real transparent background",
      ok: exportBackground === "transparent",
    },
    {
      label: `Resolution ${planned.width}×${planned.height} = ${planned.megapixels.toFixed(1)} MP`,
      ok: planned.megapixels >= 4 && planned.megapixels <= 100,
    },
    { label: "sRGB color profile tagged", ok: true },
    { label: "Empty space trimmed", ok: fit !== "full" },
    {
      label: "No added noise on transparent",
      ok: !(exportBackground === "transparent" && finishGrain > 0),
    },
    {
      label: "Edges softly faded",
      ok: (keyOptions.fade ?? 0) > 0 || fit !== "full",
    },
  ];

  return (
    <StudioShell
      left={
        <section className="space-y-3 rounded-xl border bg-card p-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Mode library</h2>
            <span className="font-mono text-xs text-muted-foreground">
              {PNG_MODE_IDS.length}
            </span>
          </div>
          <Input
            placeholder="Search modes…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-8"
          />
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={modeFilter === "all" ? "default" : "outline"}
              onClick={() => setModeFilter("all")}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={modeFilter === "favorites" ? "default" : "outline"}
              onClick={() => setModeFilter("favorites")}
            >
              Favorites
            </Button>
          </div>
          <ul className="space-y-1">
            {visibleModes.map((id) => (
              <li key={id} className="flex items-start gap-1">
                <button
                  type="button"
                  onClick={() => setMode(id)}
                  aria-pressed={mode === id}
                  className={`flex-1 rounded-md px-2 py-2 text-left text-xs transition-colors hover:bg-accent ${
                    mode === id ? "bg-accent text-accent-foreground" : ""
                  }`}
                >
                  <span className="block font-medium">
                    {PNG_MODES[id].label}
                  </span>
                  <span className="block text-[10px] text-muted-foreground">
                    {PNG_MODES[id].category}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={
                    favoriteModes.includes(id)
                      ? "Remove mode from favorites"
                      : "Add mode to favorites"
                  }
                  onClick={() => toggleFavoriteMode(id)}
                  className="p-1 text-muted-foreground hover:text-primary"
                >
                  <Star
                    className={`size-3.5 ${favoriteModes.includes(id) ? "fill-primary text-primary" : ""}`}
                  />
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
              {[1, 2, 4].map((value) => (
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

          <PngPreview
            settings={settings}
            keyOptions={keyOptions}
            finishGrain={finishGrain}
            background={previewBackground}
            zoom={zoom}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-2">
            <div className="flex gap-2">
              <Button onClick={() => setSeed(nextSeed(seed))}>Generate</Button>
              <Button variant="outline" onClick={surprise}>
                <Dices /> Surprise
              </Button>
              <Button variant="ghost" onClick={reset}>
                <RotateCcw /> Reset
              </Button>
            </div>
            <span className="text-xs text-muted-foreground">
              {previewDims.width}×{previewDims.height} preview · transparent
              asset
            </span>
          </div>
        </div>
      }
      right={
        <div className="space-y-3">
          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Canvas</h2>
            <div className="space-y-2">
              <Label className="text-xs">Shape</Label>
              <Select
                value={shape}
                onValueChange={(value) => setShape(value as ShapeId)}
              >
                <SelectTrigger aria-label="Canvas shape" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SHAPES).map(([id, item]) => (
                    <SelectItem key={id} value={id}>
                      {item.label}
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
                  min={100}
                  max={10000}
                  aria-label="Custom width"
                  value={custom.w}
                  onChange={(event) =>
                    setCustom({ ...custom, w: Number(event.target.value) })
                  }
                />
                <Input
                  type="number"
                  min={100}
                  max={10000}
                  aria-label="Custom height"
                  value={custom.h}
                  onChange={(event) =>
                    setCustom({ ...custom, h: Number(event.target.value) })
                  }
                />
              </div>
            ) : null}

            <SliderRow
              label="Amount & details"
              value={look.amount}
              min={10}
              max={200}
              onChange={(value) => setLook({ ...look, amount: value })}
            />
            <SliderRow
              label="Size / glow"
              value={look.size}
              min={10}
              max={200}
              onChange={(value) => setLook({ ...look, size: value })}
            />
            <SliderRow
              label="Hue shift"
              value={look.hue}
              min={-180}
              max={180}
              onChange={(value) => setLook({ ...look, hue: value })}
            />
            <SliderRow
              label="Color strength"
              value={look.colorStrength}
              min={0}
              max={200}
              onChange={(value) => setLook({ ...look, colorStrength: value })}
            />
            <SliderRow
              label="Grain finish"
              value={finishGrain}
              min={0}
              max={100}
              onChange={setFinishGrain}
            />
          </section>

          <PaletteEditor
            palette={palette}
            seed={seed}
            onChange={setPalette}
          />

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Transparency</h2>
            <div className="flex flex-wrap gap-1">
              {PNG_PRESETS.map((preset) => (
                <Button
                  key={preset.name}
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[10px]"
                  onClick={() => {
                    setKeyOptions({ ...keyOptions, ...preset.key });
                    if (preset.fit) setFit(preset.fit);
                    if (preset.padding !== undefined) setPadding(preset.padding);
                  }}
                >
                  {preset.name}
                </Button>
              ))}
            </div>
            <div className="flex gap-1">
              <Input
                value={presetName}
                onChange={(event) => setPresetName(event.target.value)}
                placeholder="Preset name"
                className="h-7 text-xs"
              />
              <Button size="sm" variant="outline" onClick={saveCustomPreset}>
                Save
              </Button>
            </div>
            {customPresets.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {customPresets.map((preset, index) => (
                  <Button
                    key={`${preset.name}-${index}`}
                    size="sm"
                    variant="secondary"
                    className="h-6 px-2 text-[10px]"
                    onClick={() => applyPreset(preset)}
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            ) : null}
            <div className="space-y-2">
              <Label className="text-xs">Method</Label>
              <Select
                value={keyOptions.method}
                onValueChange={(value) =>
                  setKeyOptions({
                    ...keyOptions,
                    method: value === "hard" ? "hard" : "smart",
                  })
                }
              >
                <SelectTrigger aria-label="Transparency method" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="smart">Smart glow</SelectItem>
                  <SelectItem value="hard">Solid objects</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <SliderRow
              label="Noise cleanup"
              value={keyOptions.cleanup ?? 0}
              min={0}
              max={60}
              onChange={(value) => setKeyOptions({ ...keyOptions, cleanup: value })}
            />
            <SliderRow
              label="Glow density"
              value={keyOptions.density ?? 100}
              min={50}
              max={250}
              onChange={(value) => setKeyOptions({ ...keyOptions, density: value })}
            />
            <SliderRow
              label="Opacity"
              value={keyOptions.opacity ?? 100}
              min={10}
              max={100}
              onChange={(value) => setKeyOptions({ ...keyOptions, opacity: value })}
            />
            <SliderRow
              label="Edge fade"
              value={keyOptions.fade ?? 0}
              min={0}
              max={100}
              onChange={(value) => setKeyOptions({ ...keyOptions, fade: value })}
            />
            <div className="space-y-2">
              <Label className="text-xs">PNG color</Label>
              <Select
                value={keyOptions.colorMode ?? "orig"}
                onValueChange={(value) =>
                  setKeyOptions({
                    ...keyOptions,
                    colorMode:
                      value === "white" || value === "black" || value === "custom"
                        ? value
                        : "orig",
                  })
                }
              >
                <SelectTrigger aria-label="PNG color mode" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orig">Original</SelectItem>
                  <SelectItem value="white">White</SelectItem>
                  <SelectItem value="black">Black</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
              {keyOptions.colorMode === "custom" ? (
                <Input
                  type="color"
                  aria-label="Custom key color"
                  value={keyOptions.customColor ?? "#ffffff"}
                  onChange={(event) =>
                    setKeyOptions({
                      ...keyOptions,
                      customColor: event.target.value,
                    })
                  }
                  className="h-8 w-14 p-1"
                />
              ) : null}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Export</h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label className="text-xs">Fit</Label>
                <Select
                  value={fit}
                  onValueChange={(value) =>
                    setFit(value as "trim" | "full" | "square")
                  }
                >
                  <SelectTrigger aria-label="Fit" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trim">Trim</SelectItem>
                    <SelectItem value="full">Full canvas</SelectItem>
                    <SelectItem value="square">Square</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Long side</Label>
                <Select
                  value={String(longSide)}
                  onValueChange={(value) => setLongSide(Number(value))}
                >
                  <SelectTrigger aria-label="Long side" className="w-full">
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
            </div>
            <SliderRow
              label="Padding"
              value={padding}
              min={0}
              max={20}
              onChange={setPadding}
            />
            <p className="text-[11px] text-muted-foreground">
              {contentEstimate
                ? `Content ≈ ${contentEstimate.width}×${contentEstimate.height} px · ${contentEstimate.megapixels.toFixed(1)} MP · 300 DPI (before padding)`
                : "No visible content to export"}
            </p>

            <div className="space-y-2">
              <Label className="text-xs">Background</Label>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    ["transparent", "Transparent"],
                    ["black", "Black"],
                    ["white", "White"],
                    ["sideBySide", "Side by side"],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={exportBackground === value ? "default" : "outline"}
                    onClick={() => setExportBackground(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            <Button className="w-full" onClick={exportPng} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Download />}
              Export PNG
            </Button>

            {message ? (
              <p className="break-words text-xs text-muted-foreground">
                {message}
              </p>
            ) : null}

            <div className="space-y-1.5 rounded-lg border bg-background/60 p-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold">Adobe Stock check</h3>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  {adobeChecks.every((item) => item.ok) ? "READY" : "CHECK"}
                </span>
              </div>
              <ul className="space-y-1 text-[11px]">
                {adobeChecks.map((item) => (
                  <li key={item.label} className="flex gap-1.5">
                    <span aria-hidden>{item.ok ? "✓" : "!"}</span>
                    <span className={item.ok ? "" : "text-destructive"}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      }
    />
  );
}
