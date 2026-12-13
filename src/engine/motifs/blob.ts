import { periodicNoise2D } from "../noise";
import type { Motif } from "./types";

export const blob: Motif = {
  id: "blob",
  label: "Blob",
  draw: ({ rng, size, color, accent }) => {
    const count = 48;
    const base = rng.range(0.28, 0.42) * size;
    const seed = rng.int(0, 1_000_000);
    const points: [number, number][] = [];

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const noise = periodicNoise2D(
        Math.cos(angle) * 2 + 2,
        Math.sin(angle) * 2 + 2,
        8,
        8,
        seed,
      );
      const radius = base * (0.75 + noise * 0.5);
      points.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }

    return [
      { type: "path", points, closed: true, fill: color },
      {
        type: "path",
        points: points.map(([x, y]) => [x * 0.55, y * 0.55]),
        closed: true,
        fill: accent,
      },
    ];
  },
};
