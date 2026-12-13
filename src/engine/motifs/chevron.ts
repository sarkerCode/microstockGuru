import type { Motif } from "./types";

export const chevron: Motif = {
  id: "chevron",
  label: "Chevron",
  draw: ({ rng, size, color }) => {
    const width = size * rng.range(0.3, 0.5);
    const height = size * rng.range(0.15, 0.3);
    const thickness = Math.max(1, size * rng.range(0.02, 0.05));

    return [
      {
        type: "path",
        points: [
          [-width / 2, -height / 2],
          [0, height / 2],
          [width / 2, -height / 2],
        ],
        closed: false,
        stroke: color,
        strokeWidth: thickness,
      },
    ];
  },
};
