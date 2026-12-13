import type { Motif } from "./types";

export const ribbon: Motif = {
  id: "ribbon",
  label: "Ribbon",
  draw: ({ rng, size, color, accent }) => {
    const steps = 24;
    const amplitude = size * rng.range(0.12, 0.22);
    const width = size * rng.range(0.05, 0.1);
    const phase = rng.range(0, Math.PI * 2);
    const top: [number, number][] = [];
    const bottom: [number, number][] = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (t - 0.5) * size;
      const y = Math.sin(t * Math.PI * 2 + phase) * amplitude;
      const slope =
        (Math.cos(t * Math.PI * 2 + phase) * amplitude * Math.PI * 2) / size;
      const nx = -slope;
      const ny = 1;
      const length = Math.hypot(nx, ny);

      top.push([x + (nx / length) * width, y + (ny / length) * width]);
      bottom.push([x - (nx / length) * width, y - (ny / length) * width]);
    }

    return [
      {
        type: "path",
        points: [...top, ...bottom.reverse()],
        closed: true,
        fill: color,
      },
      {
        type: "path",
        points: top,
        closed: false,
        stroke: accent,
        strokeWidth: Math.max(1, width * 0.15),
      },
    ];
  },
};
