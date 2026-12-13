import type { Motif } from "./types";

export const dots: Motif = {
  id: "dots",
  label: "Dots",
  draw: ({ rng, size, color }) =>
    Array.from({ length: rng.int(3, 7) }, () => ({
      type: "circle" as const,
      x: rng.range(-size / 2, size / 2),
      y: rng.range(-size / 2, size / 2),
      r: size * rng.range(0.04, 0.12),
      fill: color,
    })),
};
