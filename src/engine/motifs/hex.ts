import type { Motif } from "./types";

export const hex: Motif = {
  id: "hex",
  label: "Hexagon",
  draw: ({ rng, size, color, accent }) => {
    const radius = size * rng.range(0.15, 0.3);
    const rotation = rng.range(0, Math.PI / 3);
    const points: [number, number][] = Array.from(
      { length: 6 },
      (_, index) => {
        const angle = rotation + (index * Math.PI) / 3;
        return [Math.cos(angle) * radius, Math.sin(angle) * radius];
      },
    );

    return [
      { type: "path", points, closed: true, fill: color },
      {
        type: "path",
        points: points.map(([x, y]) => [x * 0.6, y * 0.6]),
        closed: true,
        fill: accent,
      },
    ];
  },
};
