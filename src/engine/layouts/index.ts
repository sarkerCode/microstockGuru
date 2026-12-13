import type { Rng } from "../rng";

export type Placement = {
  x: number;
  y: number;
  rotation: number;
  scale: number;
};

export type LayoutInput = {
  rng: Rng;
  width: number;
  height: number;
  count: number;
};

export type Layout = {
  id: string;
  label: string;
  place: (input: LayoutInput) => Placement[];
};

export const scatter: Layout = {
  id: "scatter",
  label: "Scatter",
  place: ({ rng, width, height, count }) =>
    Array.from({ length: count }, () => ({
      x: rng.range(0, width),
      y: rng.range(0, height),
      rotation: rng.range(0, 360),
      scale: rng.range(0.6, 1.4),
    })),
};

export const brick: Layout = {
  id: "brick",
  label: "Brick",
  place: ({ rng, width, height, count }) => {
    const columns = Math.max(1, Math.ceil(Math.sqrt(count * (width / height))));
    const rows = Math.max(1, Math.ceil(count / columns));
    const cellW = width / columns;
    const cellH = height / rows;

    return Array.from({ length: count }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      return {
        x: ((column + 0.5 + (row % 2 ? 0.5 : 0)) * cellW) % width,
        y: (row + 0.5) * cellH,
        rotation: rng.range(0, 360),
        scale: rng.range(0.7, 1.2),
      };
    });
  },
};

export const halfDrop: Layout = {
  id: "halfDrop",
  label: "Half drop",
  place: ({ rng, width, height, count }) => {
    const columns = Math.max(1, Math.ceil(Math.sqrt(count)));
    const rows = Math.max(1, Math.ceil(count / columns));
    const cellW = width / columns;
    const cellH = height / rows;

    return Array.from({ length: count }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      return {
        x: (column + 0.5) * cellW,
        y: ((row + 0.5 + (column % 2 ? 0.5 : 0)) * cellH) % height,
        rotation: rng.range(0, 360),
        scale: rng.range(0.7, 1.2),
      };
    });
  },
};

export const LAYOUTS = { scatter, brick, halfDrop };
export type LayoutId = keyof typeof LAYOUTS;
export const LAYOUT_IDS = Object.keys(LAYOUTS) as LayoutId[];
