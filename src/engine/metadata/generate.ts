import { parseHex, rgbToOklch } from "@/engine/color";
import type { Recipe } from "@/recipe/schema";

export type GeneratedMetadata = {
  title: string;
  description: string;
  keywords: string[];
  category: string;
};

const MOTIF_TERMS: Record<string, string[]> = {
  dots: ["polka dots", "dot pattern", "spotted", "round shapes"],
  blob: ["organic shapes", "abstract blobs", "fluid forms"],
  ribbon: ["ribbon", "flowing lines", "curved stripes"],
  leaf: ["botanical", "leaves", "foliage"],
  hex: ["hexagon", "honeycomb", "geometric"],
  chevron: ["chevron", "zigzag", "geometric lines"],
};

const LAYOUT_TERMS: Record<string, string[]> = {
  scatter: ["scattered", "random placement"],
  brick: ["brick layout", "offset rows"],
  halfDrop: ["half drop", "offset repeat"],
};

const SYMMETRY_TERMS: Record<string, string[]> = {
  p1: ["simple repeat"],
  p2: ["rotational symmetry"],
  pm: ["mirrored repeat"],
  p4m: ["kaleidoscope", "fourfold symmetry"],
  p6m: ["hexagonal symmetry", "kaleidoscope"],
};

const GENERIC = [
  "seamless pattern",
  "tileable",
  "repeatable",
  "background",
  "textile",
  "wallpaper",
  "surface design",
  "wrapping paper",
  "fabric print",
  "digital paper",
  "decorative",
  "ornamental",
  "modern",
  "trendy",
  "graphic design",
  "stock illustration",
  "vector",
  "copy space",
  "banner",
  "backdrop",
  "web background",
  "packaging",
  "stationery",
  "interior design",
  "print design",
  "creative",
  "colorful",
  "minimal",
  "abstract",
  "geometric",
  "hand drawn",
  "commercial use",
  "high resolution",
  "flat design",
  "contemporary",
];

const HUES: [number, string][] = [
  [20, "red"],
  [45, "orange"],
  [75, "amber"],
  [110, "lime"],
  [150, "green"],
  [200, "teal"],
  [235, "cyan"],
  [265, "blue"],
  [300, "violet"],
  [330, "magenta"],
  [360, "pink"],
];

export function colorName(hex: string): string {
  const { h, c, l } = rgbToOklch(parseHex(hex));
  if (c < 0.04) return l < 0.2 ? "black" : l > 0.85 ? "white" : "neutral";
  return HUES.find(([max]) => h <= max)?.[1] ?? "pink";
}

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

const unique = (values: string[]) =>
  Array.from(new Set(values.map((value) => value.trim().toLowerCase()))).filter(
    Boolean,
  );

export function generateMetadata(
  recipe: Recipe,
  options: { maxKeywords?: number; platform?: string } = {},
): GeneratedMetadata {
  const maxKeywords = options.maxKeywords ?? 49;
  const motifLayer = recipe.layers.find((layer) => layer.kind === "motif");
  const motif = String(motifLayer?.params.motif ?? "abstract");
  const layout = String(motifLayer?.params.layout ?? "scatter");
  const colors = unique(recipe.palette.map(colorName)).slice(0, 3);

  const title = capitalize(
    `${colors[0] ?? "Modern"} seamless ${motif} pattern`,
  ).slice(0, 150);

  const description = `Seamless ${motif} pattern in ${colors.join(", ") || "modern"} tones. Repeatable tile for textile, wallpaper, packaging and digital backgrounds.`.slice(
    0,
    200,
  );

  const keywords = unique([
    ...(MOTIF_TERMS[motif] ?? ["pattern"]),
    ...(SYMMETRY_TERMS[recipe.symmetry] ?? []),
    ...(LAYOUT_TERMS[layout] ?? []),
    ...colors,
    ...GENERIC,
  ]).slice(0, maxKeywords);

  return {
    title,
    description,
    keywords,
    category: "Graphic Resources",
  };
}
