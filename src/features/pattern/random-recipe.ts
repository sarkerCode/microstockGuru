import { LAYOUT_IDS } from "@/engine/layouts";
import { MOTIF_IDS } from "@/engine/motifs";
import { PALETTE_PRESETS, randomPalette } from "@/engine/palette";
import { createRng } from "@/engine/rng";
import { SYMMETRY_GROUPS } from "@/engine/symmetry";
import type { Recipe } from "@/recipe/schema";

const BACKDROPS = ["none", "grid", "gingham", "dots", "waves"];

/** Build a random but reproducible variant from a human-readable seed. */
export function randomRecipe(current: Recipe, seed: string): Recipe {
  const rng = createRng(seed);
  const motif = rng.pick(MOTIF_IDS);
  const layout = rng.pick(LAYOUT_IDS);
  const symmetry = rng.pick(SYMMETRY_GROUPS);
  const palette = rng.chance(0.5)
    ? rng.pick(PALETTE_PRESETS).colors
    : randomPalette(rng);
  const backdrop = rng.pick(BACKDROPS);

  const motifLayer =
    current.layers.find((layer) => layer.kind === "motif") ??
    current.layers[0];

  const layers = current.layers
    .filter((layer) => layer.kind !== "grid")
    .map((layer) =>
      layer.id === motifLayer.id
        ? {
            ...layer,
            params: {
              ...layer.params,
              motif,
              layout,
              count: rng.int(8, 48),
              size: rng.int(40, 260),
              rotationSpread: rng.int(0, 100),
              jitter: rng.int(0, 60),
              outlineWidth: rng.chance(0.4) ? rng.int(1, 6) : 0,
            },
          }
        : layer,
    );

  if (backdrop !== "none") {
    layers.push({
      id: "backdrop",
      name: "Backdrop",
      kind: "grid",
      visible: true,
      locked: false,
      opacity: 1,
      blend: "normal",
      params: {
        backdrop,
        density: rng.int(6, 24),
        strength: rng.int(10, 60),
        color: palette[1] ?? "#000000",
      },
    });
  }

  return { ...current, seed, symmetry, palette, layers };
}
