import { MOTIF_IDS } from "@/engine/motifs";
import { PALETTE_PRESETS } from "@/engine/palette";

import { DEFAULT_RECIPE, type Recipe } from "./schema";

export type Preset = { id: string; name: string; recipe: Recipe };

function makePreset(
  index: number,
  motif: string,
  symmetry: Recipe["symmetry"],
): Preset {
  const palette = PALETTE_PRESETS[index % PALETTE_PRESETS.length];

  return {
    id: `${motif}-${index + 1}`,
    name: `${palette.name} ${motif}`,
    recipe: {
      ...DEFAULT_RECIPE,
      seed: `${motif}-${index + 1}`,
      symmetry,
      palette: palette.colors,
      layers: DEFAULT_RECIPE.layers.map((layer) => ({
        ...layer,
        params: { ...layer.params, motif },
      })),
      meta: {
        name: `${palette.name} ${motif}`,
        keywords: [
          motif,
          "pattern",
          "seamless",
          ...palette.name.toLowerCase().split(" "),
        ],
      },
    },
  };
}

export const PRESETS: Preset[] = MOTIF_IDS.flatMap((motif, index) => [
  makePreset(index * 2, motif, "p1"),
  makePreset(index * 2 + 1, motif, index % 2 ? "p4m" : "p2"),
]);
