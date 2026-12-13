import type { Motif } from "./types";

export const leaf: Motif = {
  id: "leaf",
  label: "Leaf",
  draw: ({ rng, size, color, accent }) => {
    const length = size * rng.range(0.4, 0.7);
    const width = length * rng.range(0.3, 0.5);
    const steps = 20;
    const points: [number, number][] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      points.push([(t - 0.5) * length, Math.sin(t * Math.PI) * width]);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      points.push([(t - 0.5) * length, -Math.sin(t * Math.PI) * width]);
    }

    return [
      { type: "path", points, closed: true, fill: color },
      {
        type: "path",
        points: [
          [-length / 2, 0],
          [length / 2, 0],
        ],
        closed: false,
        stroke: accent,
        strokeWidth: Math.max(1, width * 0.08),
      },
    ];
  },
};
