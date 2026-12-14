export type PosterFontId = "sans" | "serif" | "mono";

/** Reliable system stacks for canvas and SVG text (no font loading needed). */
export const POSTER_FONTS: Record<PosterFontId, string> = {
  sans: "Arial, Helvetica, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'Courier New', monospace",
};

export function fontStack(value: unknown): string {
  return POSTER_FONTS[value as PosterFontId] ?? POSTER_FONTS.sans;
}
