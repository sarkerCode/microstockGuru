import { MOTIF_IDS } from "@/engine/motifs";
import { PALETTE_PRESETS } from "@/engine/palette";
import { DEFAULT_RECIPE, recipeSchema, type Recipe } from "@/recipe/schema";

export type PosterFormat = {
  id: string;
  label: string;
  width: number;
  height: number;
};

/** Print and social formats; the tile ratio is the poster ratio. */
export const POSTER_FORMATS: PosterFormat[] = [
  { id: "portrait", label: "Portrait 2:3", width: 1024, height: 1536 },
  { id: "a4", label: "A4", width: 1024, height: 1448 },
  { id: "square", label: "Square", width: 1024, height: 1024 },
  { id: "story", label: "Story 9:16", width: 1024, height: 1820 },
];

export const POSTER_CATEGORIES = [
  "Minimal",
  "Botanical",
  "Geometric",
  "Retro",
] as const;

export type PosterCategory = (typeof POSTER_CATEGORIES)[number];

export type PosterPreset = {
  id: string;
  name: string;
  category: PosterCategory;
  format: string;
  recipe: Recipe;
};

const SYMMETRY: Recipe["symmetry"][] = ["p1", "p2", "pm"];

function makePreset(
  category: PosterCategory,
  slot: number,
  index: number,
): PosterPreset {
  const motif = MOTIF_IDS[index % MOTIF_IDS.length];
  const palette = PALETTE_PRESETS[index % PALETTE_PRESETS.length];
  const format = POSTER_FORMATS[index % POSTER_FORMATS.length];

  const recipe: Recipe = {
    ...DEFAULT_RECIPE,
    seed: `${category.toLowerCase()}-poster-${slot + 1}`,
    tile: { w: format.width, h: format.height },
    symmetry: SYMMETRY[slot % SYMMETRY.length],
    palette: palette.colors,
    layers: [
      ...DEFAULT_RECIPE.layers.map((layer) => ({
        ...layer,
        params: {
          ...layer.params,
          motif,
          count: 16 + slot * 6,
          size: 140 - slot * 20,
        },
      })),
      {
        id: "poster-title",
        name: "Title",
        kind: "text",
        visible: true,
        locked: false,
        opacity: 1,
        blend: "normal",
        params: {
          text: `${palette.name} {year}`,
          fontSize: Math.max(24, Math.round(format.width * 0.07)),
          color: palette.colors[0] ?? "#0b0d10",
          font: slot % 2 === 0 ? "serif" : "sans",
          x: Math.round(format.width / 2),
          y: Math.round(format.height * 0.85),
          align: "center",
        },
      },
    ],
    meta: {
      name: `${palette.name} ${category} poster`,
      keywords: [category.toLowerCase(), motif, "poster", "print", "wall art"],
    },
  };

  return {
    id: `${category.toLowerCase()}-${slot + 1}`,
    name: `${palette.name} ${motif}`,
    category,
    format: format.id,
    recipe,
  };
}

export const POSTER_PRESETS: PosterPreset[] = POSTER_CATEGORIES.flatMap(
  (category, categoryIndex) =>
    [0, 1, 2].map((slot) =>
      makePreset(category, slot, categoryIndex * 3 + slot),
    ),
);

/** Change the poster format while keeping the design. */
export function withFormat(recipe: Recipe, formatId: string): Recipe {
  const format =
    POSTER_FORMATS.find((item) => item.id === formatId) ?? POSTER_FORMATS[0];
  return { ...recipe, tile: { w: format.width, h: format.height } };
}

/** Every preset must be a valid recipe (checked again by the tests). */
export function validPosterPresets(): PosterPreset[] {
  return POSTER_PRESETS.filter((preset) => recipeSchema.safeParse(preset.recipe).success);
}
