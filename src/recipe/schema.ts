import { z } from "zod";

export const RECIPE_VERSION = 1;

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, "Expected a hex color");

export const layerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  kind: z.enum(["motif", "stripe", "grid", "texture", "text"]),
  visible: z.boolean(),
  locked: z.boolean(),
  opacity: z.number().min(0).max(1),
  blend: z.enum(["normal", "multiply", "screen", "overlay"]),
  params: z.record(z.string(), z.unknown()),
});

export const recipeSchema = z.object({
  v: z.literal(RECIPE_VERSION),
  engine: z.literal("forge"),
  seed: z.string().min(1).max(128),
  tile: z.object({
    w: z.number().int().min(64).max(8192),
    h: z.number().int().min(64).max(8192),
  }),
  seamless: z.boolean(),
  symmetry: z.enum(["p1", "p2", "pm", "p4m", "p6m"]),
  layers: z.array(layerSchema).min(1).max(32),
  palette: z.array(hex).min(1).max(12),
  background: z.object({
    type: z.enum(["solid", "transparent"]),
    color: hex,
  }),
  post: z.object({
    grain: z.number().min(0).max(100),
    vignette: z.number().min(0).max(100),
    blur: z.number().min(0).max(100),
  }),
  tune: z
    .object({
      hue: z.number().min(-180).max(180).default(0),
      saturation: z.number().min(-100).max(100).default(0),
      contrast: z.number().min(-100).max(100).default(0),
      brightness: z.number().min(-100).max(100).default(0),
    })
    .default({ hue: 0, saturation: 0, contrast: 0, brightness: 0 }),
  meta: z.object({
    name: z.string().max(120),
    keywords: z.array(z.string().max(64)).max(49),
  }),
});

export type Recipe = z.infer<typeof recipeSchema>;
export type RecipeLayer = z.infer<typeof layerSchema>;

export const DEFAULT_RECIPE: Recipe = recipeSchema.parse({
  v: 1,
  engine: "forge",
  seed: "amber-otter-42",
  tile: { w: 1024, h: 1024 },
  seamless: true,
  symmetry: "p1",
  layers: [
    {
      id: "motif-1",
      name: "Motif",
      kind: "motif",
      visible: true,
      locked: false,
      opacity: 1,
      blend: "normal",
      params: { motif: "dots", count: 24, size: 120 },
    },
  ],
  palette: ["#0b0d10", "#c6f24e", "#f5f5f2", "#84cc16", "#1c2229"],
  background: { type: "solid", color: "#fafaf7" },
  post: { grain: 0, vignette: 0, blur: 0 },
  tune: { hue: 0, saturation: 0, contrast: 0, brightness: 0 },
  meta: { name: "Untitled pattern", keywords: ["seamless", "pattern"] },
});

export function parseRecipe(input: unknown): Recipe {
  return recipeSchema.parse(input);
}

export function migrate(input: unknown): Recipe {
  if (!input || typeof input !== "object") {
    throw new Error("Recipe must be an object");
  }

  const version = (input as { v?: number }).v ?? 0;
  if (version > RECIPE_VERSION) {
    throw new Error(
      `Recipe version ${version} is newer than supported ${RECIPE_VERSION}`,
    );
  }

  // Future migrations (v0 → v1, v1 → v2, ...) are applied here in order.
  return recipeSchema.parse(input);
}
