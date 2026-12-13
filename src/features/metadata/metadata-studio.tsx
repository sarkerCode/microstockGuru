"use client";

import {
  FileArchive,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { strToU8, zipSync } from "fflate";

import { SliderRow } from "@/components/studio/slider-row";
import { StudioShell } from "@/components/studio/studio-shell";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { MARKETPLACE_PROFILES } from "@/config/marketplace";
import {
  isNearDuplicate,
} from "@/engine/metadata/duplicate";
import {
  dHashPair,
  isPerceptualDuplicate,
  type PerceptualHash,
} from "@/engine/metadata/dhash";
import {
  generateMetadata,
  type GeneratedMetadata,
} from "@/engine/metadata/generate";
import {
  buildKeywordPrompt,
  parseKeywordResponse,
} from "@/engine/metadata/prompt";
import { buildPatternScene } from "@/features/pattern/build-scene";
import { randomRecipe } from "@/features/pattern/random-recipe";
import { downloadBlob } from "@/lib/download";
import {
  askByok,
  BYOK_PROVIDERS,
  type ByokProviderId,
} from "@/lib/byok";
import { planSize } from "@/lib/export";
import { toAdobeCsv } from "@/lib/metadata/csv";
import { embedPngMetadata, toMetadataJson } from "@/lib/metadata/embed";
import { readImageMetadata } from "@/lib/metadata/read";
import type { Recipe } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";
import { useStudio } from "@/store/studio";

type Variant = {
  id: string;
  recipe: Recipe;
  selected: boolean;
  metadata: GeneratedMetadata;
  hash: PerceptualHash | null;
  duplicateOf: number | null;
};

const HASH_RENDER_WIDTH = 72;
const HASH_RENDER_HEIGHT = 64;

/** Perceptual hash of the rendered design, or null when canvas is unavailable. */
function recipeDHash(recipe: Recipe): PerceptualHash | null {
  const canvas = document.createElement("canvas");
  canvas.width = HASH_RENDER_WIDTH;
  canvas.height = HASH_RENDER_HEIGHT;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  context.scale(
    HASH_RENDER_WIDTH / recipe.tile.w,
    HASH_RENDER_HEIGHT / recipe.tile.h,
  );
  renderScene(context, buildPatternScene(recipe));
  return dHashPair(
    context.getImageData(0, 0, HASH_RENDER_WIDTH, HASH_RENDER_HEIGHT),
  );
}

function Thumb({ recipe, size = 96 }: { recipe: Recipe; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    canvas.width = size;
    canvas.height = size;

    const scene = buildPatternScene(recipe);
    context.clearRect(0, 0, size, size);
    context.save();
    context.scale(size / scene.width, size / scene.height);
    renderScene(context, scene);
    context.restore();
  }, [recipe, size]);

  return <canvas ref={ref} aria-hidden className="rounded-md border bg-muted" />;
}

async function recipeBlob(recipe: Recipe, longSide = 1200): Promise<Blob> {
  const plan = planSize({
    width: recipe.tile.w,
    height: recipe.tile.h,
    longSide,
    minMP: 4.2,
  });
  const canvas = document.createElement("canvas");
  canvas.width = plan.width;
  canvas.height = plan.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");

  context.scale(plan.width / recipe.tile.w, plan.height / recipe.tile.h);
  renderScene(context, buildPatternScene(recipe));

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("Could not encode the image");
  return blob;
}

export function MetadataStudio() {
  const baseRecipe = useStudio((state) => state.recipe);
  const [platform, setPlatform] = useState("adobe");
  const [count, setCount] = useState(8);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [active, setActive] = useState(0);
  const [keywordInput, setKeywordInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [provider, setProvider] = useState<ByokProviderId>("gemini");
  const [apiKey, setApiKey] = useState("");
  const [busyAi, setBusyAi] = useState(false);

  const profile = MARKETPLACE_PROFILES[platform] ?? MARKETPLACE_PROFILES.adobe;
  const current = variants[active];
  const selected = variants.filter((variant) => variant.selected);

  const generateBatch = () => {
    const items: Variant[] = [];

    for (let index = 0; index < count; index++) {
      const recipe =
        index === 0
          ? baseRecipe
          : randomRecipe(baseRecipe, `${baseRecipe.seed}-batch-${index}`);
      const metadata = generateMetadata(recipe, {
        maxKeywords: profile.maxKeywords,
      });
      const hash = recipeDHash(recipe);
      const duplicateOf = items.findIndex(
        (item) =>
          isNearDuplicate(item.recipe, recipe) ||
          (hash !== null &&
            item.hash !== null &&
            isPerceptualDuplicate(item.hash, hash)),
      );

      items.push({
        id: `${index}`,
        recipe,
        selected: duplicateOf < 0,
        metadata,
        hash,
        duplicateOf: duplicateOf < 0 ? null : duplicateOf,
      });
    }

    setVariants(items);
    setActive(0);
    setMessage(
      `${items.length} variants generated · ${items.filter((item) => item.duplicateOf !== null).length} flagged as similar`,
    );
  };

  const toggleSelected = (index: number) => {
    setVariants((items) =>
      items.map((item, i) =>
        i === index ? { ...item, selected: !item.selected } : item,
      ),
    );
  };

  const updateMetadata = (patch: Partial<GeneratedMetadata>) => {
    setVariants((items) =>
      items.map((item, index) =>
        index === active
          ? { ...item, metadata: { ...item.metadata, ...patch } }
          : item,
      ),
    );
  };

  const importFile = async (file: File | undefined) => {
    if (!file || !current) return;
    const parsed = readImageMetadata(new Uint8Array(await file.arrayBuffer()));
    const hasMetadata =
      parsed.title ||
      parsed.description ||
      parsed.keywords ||
      parsed.category;
    if (!hasMetadata) {
      setMessage(`No embedded metadata found in ${file.name}`);
      return;
    }

    updateMetadata({
      ...(parsed.title ? { title: parsed.title } : {}),
      ...(parsed.description ? { description: parsed.description } : {}),
      ...(parsed.keywords
        ? { keywords: parsed.keywords.slice(0, profile.maxKeywords) }
        : {}),
      ...(parsed.category ? { category: parsed.category } : {}),
    });
    setMessage(`Read metadata from ${file.name} locally; the file was never uploaded`);
  };

  const addKeyword = () => {
    if (!current) return;
    const value = keywordInput.trim().toLowerCase();
    if (!value) return;

    updateMetadata({
      keywords: [
        ...current.metadata.keywords.filter((keyword) => keyword !== value),
        value,
      ].slice(0, profile.maxKeywords),
    });
    setKeywordInput("");
  };

  const updateKey = (value: string) => {
    setApiKey(value);
  };

  const suggestKeywords = async () => {
    if (!current) return;
    const index = active;
    const prompt = buildKeywordPrompt(current.metadata, profile.maxKeywords);
    setBusyAi(true);
    setMessage("");
    try {
      const text = await askByok(provider, prompt, { key: apiKey });
      const suggested = parseKeywordResponse(text, profile.maxKeywords);
      setVariants((items) =>
        items.map((item, itemIndex) => {
          if (itemIndex !== index) return item;
          const keywords = Array.from(
            new Set([...item.metadata.keywords, ...suggested]),
          ).slice(0, profile.maxKeywords);
          return { ...item, metadata: { ...item.metadata, keywords } };
        }),
      );
      setMessage(
        `${suggested.length} AI keywords suggested · the key stayed in this tab`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI request failed");
    } finally {
      setBusyAi(false);
    }
  };

  const csv = useMemo(
    () =>
      toAdobeCsv(
        selected.map((variant) => ({
          filename: `microstockguru-${variant.recipe.seed}.png`,
          title: variant.metadata.title,
          description: variant.metadata.description,
          keywords: variant.metadata.keywords,
          category: variant.metadata.category,
        })),
      ),
    [selected],
  );

  const exportCsv = () => {
    downloadBlob(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
      "microstockguru-metadata.csv",
    );
  };

  const sidecar = useMemo(
    () =>
      toMetadataJson(
        selected.map((variant) => ({
          filename: `microstockguru-${variant.recipe.seed}.png`,
          title: variant.metadata.title,
          description: variant.metadata.description,
          keywords: variant.metadata.keywords,
          category: variant.metadata.category,
        })),
      ),
    [selected],
  );

  const exportJson = () => {
    downloadBlob(
      new Blob([sidecar], { type: "application/json" }),
      "microstockguru-metadata.json",
    );
  };

  const exportZip = async () => {
    setBusy(true);
    setMessage("");

    try {
      const files: Record<string, Uint8Array> = {};

      for (const variant of selected) {
        const blob = await recipeBlob(variant.recipe);
        const png = new Uint8Array(await blob.arrayBuffer());
        files[`microstockguru-${variant.recipe.seed}.png`] = embedPngMetadata(
          png,
          {
            title: variant.metadata.title,
            description: variant.metadata.description,
            keywords: variant.metadata.keywords,
            category: variant.metadata.category,
          },
        );
      }

      files["metadata.csv"] = strToU8(csv);
      files["metadata.json"] = strToU8(sidecar);
      const zipped = zipSync(files);
      const buffer = new ArrayBuffer(zipped.byteLength);
      new Uint8Array(buffer).set(zipped);

      downloadBlob(
        new Blob([buffer], { type: "application/zip" }),
        "microstockguru-batch.zip",
      );
      setMessage(`${selected.length} images + metadata.csv/json zipped`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ZIP export failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <StudioShell
      left={
        <div className="space-y-3">
          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Base design</h2>
            <div className="flex items-center gap-2">
              <Thumb recipe={baseRecipe} size={64} />
              <div className="min-w-0 text-xs">
                <p className="truncate font-mono">{baseRecipe.seed}</p>
                <p className="text-muted-foreground">
                  {baseRecipe.tile.w}×{baseRecipe.tile.h}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Uses the current Pattern Studio recipe.
            </p>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Batch</h2>
            <div className="space-y-2">
              <Label className="text-xs">Platform</Label>
              <Select
                value={platform}
                onValueChange={(value) => setPlatform(value ?? "adobe")}
              >
                <SelectTrigger aria-label="Platform" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(MARKETPLACE_PROFILES).map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <SliderRow
              label="Variants"
              value={count}
              min={2}
              max={24}
              onChange={setCount}
            />
            <Button className="w-full" onClick={generateBatch}>
              <Wand2 /> Generate metadata
            </Button>
            <p className="text-[11px] text-muted-foreground">
              {profile.label}: title ≤ {profile.maxTitleChars} chars, up to{" "}
              {profile.maxKeywords} keywords.
            </p>
          </section>
        </div>
      }
      center={
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border bg-card p-2 text-xs">
            <span className="font-medium">Contact sheet</span>
            <span className="text-muted-foreground">
              {selected.length} / {variants.length} selected
            </span>
          </div>

          {variants.length === 0 ? (
            <div className="grid min-h-64 place-items-center rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Generate a batch to see variants here.
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {variants.map((variant, index) => (
                <li
                  key={variant.id}
                  className={`space-y-2 rounded-xl border p-2 ${
                    active === index ? "ring-2 ring-ring" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    className="block w-full"
                    aria-label={`Edit variant ${index + 1}`}
                  >
                    <Thumb recipe={variant.recipe} />
                  </button>
                  <div className="flex items-center justify-between gap-1">
                    <label className="flex items-center gap-1.5 text-[11px]">
                      <input
                        type="checkbox"
                        checked={variant.selected}
                        onChange={() => toggleSelected(index)}
                        aria-label={`Select variant ${index + 1}`}
                        className="size-3.5 accent-primary"
                      />
                      #{index + 1}
                    </label>
                    {variant.duplicateOf !== null ? (
                      <Badge variant="destructive" className="text-[9px]">
                        similar to #{variant.duplicateOf + 1}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[9px]">
                        unique
                      </Badge>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      }
      right={
        <div className="space-y-3">
          <section className="space-y-3 rounded-xl border bg-card p-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Metadata</h2>
              {current ? (
                <span className="font-mono text-[10px] text-muted-foreground">
                  #{active + 1}
                </span>
              ) : null}
            </div>

            {current ? (
              <label className="flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground">
                <Upload className="size-3" />
                Import metadata from image
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="sr-only"
                  aria-label="Import metadata from image file"
                  onChange={(event) => {
                    void importFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            ) : null}

            {current ? (
              <>
                <div className="space-y-2">
                  <Label className="text-xs">Title</Label>
                  <Input
                    aria-label="Title"
                    value={current.metadata.title}
                    maxLength={profile.maxTitleChars}
                    onChange={(event) =>
                      updateMetadata({ title: event.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    aria-label="Description"
                    value={current.metadata.description}
                    rows={3}
                    maxLength={200}
                    onChange={(event) =>
                      updateMetadata({ description: event.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">Keywords</Label>
                    <span className="text-[10px] text-muted-foreground">
                      {current.metadata.keywords.length} / {profile.maxKeywords} ·
                      first 10 weigh most
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {current.metadata.keywords.map((keyword) => (
                      <button
                        key={keyword}
                        type="button"
                        aria-label={`Remove ${keyword}`}
                        onClick={() =>
                          updateMetadata({
                            keywords: current.metadata.keywords.filter(
                              (value) => value !== keyword,
                            ),
                          })
                        }
                        className="rounded-full border bg-secondary px-2 py-0.5 text-[10px] hover:border-destructive hover:text-destructive"
                      >
                        {keyword} ×
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <Input
                      aria-label="Add keyword"
                      value={keywordInput}
                      onChange={(event) => setKeywordInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addKeyword();
                        }
                      }}
                      placeholder="Add keyword"
                      className="h-7 text-xs"
                    />
                    <Button size="sm" variant="outline" onClick={addKeyword}>
                      Add
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Category</Label>
                  <Input
                    aria-label="Category"
                    value={current.metadata.category}
                    onChange={(event) =>
                      updateMetadata({ category: event.target.value })
                    }
                  />
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                No variant selected.
              </p>
            )}
          </section>

          <section className="space-y-2 rounded-xl border bg-card p-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">AI assist (BYO key)</h2>
              <Badge variant="secondary" className="text-[9px]">
                optional
              </Badge>
            </div>
            <Select
              value={provider}
              onValueChange={(value) => {
                setProvider((value ?? "gemini") as ByokProviderId);
                setApiKey("");
              }}
            >
              <SelectTrigger aria-label="AI provider" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BYOK_PROVIDERS.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="password"
              aria-label="API key"
              autoComplete="off"
              placeholder={
                BYOK_PROVIDERS.find((item) => item.id === provider)?.keyHint ??
                "API key"
              }
              value={apiKey}
              onChange={(event) => updateKey(event.target.value)}
              className="h-7 text-xs"
            />
            <Button
              className="w-full"
              size="sm"
              variant="outline"
              onClick={() => void suggestKeywords()}
              disabled={busyAi || !current || !apiKey}
            >
              {busyAi ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              Suggest keywords
            </Button>
            <p className="text-[10px] text-muted-foreground">
              The key stays in memory for this tab only and is sent only to the
              provider you choose. Off unless you add a key.
            </p>
          </section>

          <section className="space-y-3 rounded-xl border bg-card p-3">
            <h2 className="text-sm font-semibold">Export</h2>
            <Button
              className="w-full"
              variant="outline"
              onClick={exportCsv}
              disabled={selected.length === 0}
            >
              <FileSpreadsheet /> Export CSV ({selected.length})
            </Button>
            <Button
              className="w-full"
              variant="outline"
              onClick={exportJson}
              disabled={selected.length === 0}
            >
              <FileJson /> Export JSON sidecar ({selected.length})
            </Button>
            <Button
              className="w-full"
              onClick={exportZip}
              disabled={busy || selected.length === 0}
            >
              {busy ? <Loader2 className="animate-spin" /> : <FileArchive />}
              Export ZIP (images + CSV)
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
