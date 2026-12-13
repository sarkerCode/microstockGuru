import { oklchToHex, parseHex, rgbToOklch } from "./color";
import type { Rng } from "./rng";

export type Harmony =
  | "analogous"
  | "complementary"
  | "triadic"
  | "split"
  | "monochrome";

const OFFSETS: Record<Harmony, number[]> = {
  analogous: [0, 30, -30, 60, -60],
  complementary: [0, 180, 30, 210, -30],
  triadic: [0, 120, 240, 60, 180],
  split: [0, 150, 210, 75, 285],
  monochrome: [0, 0, 0, 0, 0],
};

export const PALETTE_PRESETS: { name: string; colors: string[] }[] = [
  { name: "Citrus Ink", colors: ["#0b0d10", "#c6f24e", "#f5f5f2", "#84cc16", "#1c2229"] },
  { name: "Paper Teal", colors: ["#fafaf7", "#0f766e", "#e6f4f1", "#f59e0b", "#12161b"] },
  { name: "Berry Pop", colors: ["#3b0d2a", "#ff4fa3", "#ffd166", "#7c5cff", "#fff5fb"] },
  { name: "Ocean Glass", colors: ["#071a2b", "#2dd4bf", "#60a5fa", "#e0f2fe", "#0f172a"] },
  { name: "Terracotta", colors: ["#2b1a12", "#e07a5f", "#f2cc8f", "#81b29a", "#3d405b"] },
  { name: "Lilac Fog", colors: ["#1b1033", "#b794f6", "#f6e7ff", "#ff8fab", "#f0e6ff"] },
  { name: "Solar Flare", colors: ["#1a0b00", "#ff7a00", "#ffd60a", "#ff2e63", "#fff3e0"] },
  { name: "Moss Stone", colors: ["#141a12", "#7f9c6b", "#d8e2c8", "#b08968", "#2b3328"] },
  { name: "Midnight Neon", colors: ["#05061a", "#0a2bff", "#00d4ff", "#ff3d7f", "#e6f7ff"] },
  { name: "Peach Cream", colors: ["#fff7f0", "#ffb38a", "#ff7aa2", "#7c3aed", "#2b1b2f"] },
  { name: "Arctic Mono", colors: ["#0b0d10", "#4b5563", "#9ca3af", "#e5e7eb", "#f9fafb"] },
  { name: "Golden Hour", colors: ["#1f1300", "#f59e0b", "#fde68a", "#ea580c", "#fffaf0"] },
];

export function harmonyPalette(baseHex: string, harmony: Harmony): string[] {
  const base = rgbToOklch(parseHex(baseHex));

  return OFFSETS[harmony].map((offset, index) =>
    oklchToHex({
      l: Math.min(0.95, Math.max(0.12, base.l + (index - 2) * 0.07)),
      c: index === 0 ? base.c : Math.max(0.02, base.c * 0.85),
      h: (base.h + offset + 360) % 360,
    }),
  );
}

export function randomPalette(rng: Rng, locked: string[] = []): string[] {
  const count = 5;
  const hue = rng.range(0, 360);

  const colors = Array.from({ length: count }, (_, index) =>
    oklchToHex({
      l: rng.range(0.3, 0.85),
      c: rng.range(0.04, 0.16),
      h: (hue + index * 28) % 360,
    }),
  );

  for (let i = 0; i < Math.min(locked.length, count); i++) {
    if (locked[i]) colors[i] = locked[i];
  }

  return colors;
}
