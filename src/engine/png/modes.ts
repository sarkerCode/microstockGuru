import { periodicNoise2D } from "../noise";
import { hashSeed, type Rng } from "../rng";
import type { SceneNode } from "../scene";

export type PngLook = {
  amount: number;
  size: number;
  hue: number;
  colorStrength: number;
};

export type PngDrawContext = {
  rng: Rng;
  width: number;
  height: number;
  palette: string[];
  look: PngLook;
};

export type PngMode = {
  id: string;
  label: string;
  category: string;
  draw: (context: PngDrawContext) => SceneNode[];
};

const unit = (context: PngDrawContext) =>
  Math.min(context.width, context.height);

const count = (context: PngDrawContext, base: number) =>
  Math.max(1, Math.round((base * context.look.amount) / 100));

const scale = (context: PngDrawContext) => context.look.size / 100;

const pickColor = (context: PngDrawContext) =>
  context.rng.chance(0.35) ? "#ffffff" : context.rng.pick(context.palette);

export const bokeh: PngMode = {
  id: "bokeh",
  label: "Bokeh",
  category: "Glitter & Bokeh",
  draw: (context) => {
    const nodes: SceneNode[] = [];
    const total = count(context, 16);

    for (let i = 0; i < total; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const radius =
        unit(context) * 0.08 * scale(context) * context.rng.range(0.35, 1.5);
      const fill = pickColor(context);

      nodes.push(
        {
          type: "group",
          transform: [1, 0, 0, 1, x, y],
          opacity: 0.08,
          children: [{ type: "circle", x: 0, y: 0, r: radius * 1.7, fill }],
        },
        {
          type: "group",
          transform: [1, 0, 0, 1, x, y],
          opacity: 0.18,
          children: [{ type: "circle", x: 0, y: 0, r: radius * 1.25, fill }],
        },
        {
          type: "group",
          transform: [1, 0, 0, 1, x, y],
          opacity: 0.55,
          children: [{ type: "circle", x: 0, y: 0, r: radius, fill }],
        },
      );
    }

    return nodes;
  },
};

export const sparkles: PngMode = {
  id: "sparkles",
  label: "Sparkles",
  category: "Sparkle & Stars",
  draw: (context) => {
    const nodes: SceneNode[] = [];
    const total = count(context, 28);

    for (let i = 0; i < total; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const size =
        unit(context) * 0.02 * scale(context) * context.rng.range(0.4, 1.8);
      const fill = pickColor(context);

      nodes.push({
        type: "group",
        transform: [1, 0, 0, 1, x, y],
        children: [
          {
            type: "path",
            closed: true,
            fill,
            points: [
              [0, -size],
              [size * 0.15, -size * 0.15],
              [size, 0],
              [size * 0.15, size * 0.15],
              [0, size],
              [-size * 0.15, size * 0.15],
              [-size, 0],
              [-size * 0.15, -size * 0.15],
            ],
          },
          { type: "circle", x: 0, y: 0, r: size * 0.12, fill: "#ffffff" },
        ],
      });
    }

    return nodes;
  },
};

export const flare: PngMode = {
  id: "flare",
  label: "Light flare",
  category: "Light & Flare",
  draw: (context) => {
    const nodes: SceneNode[] = [];
    const cx = context.width / 2;
    const cy = context.height / 2;
    const size = unit(context) * scale(context);
    const halo = context.palette[1] ?? "#ffffff";

    for (const [radius, opacity] of [
      [0.24, 0.06],
      [0.16, 0.1],
      [0.1, 0.16],
      [0.055, 0.3],
      [0.025, 0.6],
    ] as const) {
      nodes.push({
        type: "group",
        transform: [1, 0, 0, 1, cx, cy],
        opacity,
        children: [{ type: "circle", x: 0, y: 0, r: size * radius, fill: halo }],
      });
    }

    const rays = count(context, 14);
    for (let i = 0; i < rays; i++) {
      const angle = context.rng.range(0, Math.PI * 2);
      const length =
        Math.max(context.width, context.height) *
        context.rng.range(0.15, 0.6);
      const width = size * 0.004 * context.rng.range(0.5, 2);

      nodes.push({
        type: "path",
        points: [
          [cx, cy],
          [cx + Math.cos(angle) * length, cy + Math.sin(angle) * length],
        ],
        closed: false,
        stroke: "#ffffff",
        strokeWidth: width,
      });
    }

    return nodes;
  },
};

export const smoke: PngMode = {
  id: "smoke",
  label: "Smoke",
  category: "Smoke & Cloud",
  draw: (context) => {
    const nodes: SceneNode[] = [];
    const total = count(context, 36);

    for (let i = 0; i < total; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const radius =
        unit(context) * 0.18 * scale(context) * context.rng.range(0.4, 1.8);

      nodes.push({
        type: "group",
        transform: [1, 0, 0, 1, x, y],
        opacity: context.rng.range(0.03, 0.1),
        children: [
          {
            type: "circle",
            x: 0,
            y: 0,
            r: radius,
            fill: context.rng.pick(context.palette),
          },
        ],
      });
    }

    return nodes;
  },
};

export const halftone: PngMode = {
  id: "halftone",
  label: "Halftone",
  category: "Halftone & Pattern",
  draw: (context) => {
    const nodes: SceneNode[] = [];
    const columns = Math.max(8, Math.round(42 * scale(context)));
    const cell = context.width / columns;
    const rows = Math.ceil(context.height / cell);
    const base = hashSeed("halftone");

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column + 0.5) * cell;
        const y = (row + 0.5) * cell;
        const noise = periodicNoise2D(
          column * 0.18,
          row * 0.18,
          9,
          9,
          base,
        );
        const radius = cell * 0.48 * noise * (context.look.amount / 100);
        if (radius < 0.2) continue;

        nodes.push({
          type: "circle",
          x,
          y,
          r: radius,
          fill: context.rng.pick(context.palette),
        });
      }
    }

    return nodes;
  },
};

export const confetti: PngMode = {
  id: "confetti",
  label: "Confetti",
  category: "Festive",
  draw: (context) => {
    const nodes: SceneNode[] = [];
    const total = count(context, 48);

    for (let i = 0; i < total; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const size =
        unit(context) * 0.012 * scale(context) * context.rng.range(0.6, 2);
      const angle = context.rng.range(0, Math.PI * 2);
      const halfWidth = size * context.rng.range(0.4, 1);
      const halfHeight = size;

      const corners: [number, number][] = [
        [-halfWidth, -halfHeight],
        [halfWidth, -halfHeight],
        [halfWidth, halfHeight],
        [-halfWidth, halfHeight],
      ].map(([px, py]) => [
        px * Math.cos(angle) - py * Math.sin(angle) + x,
        px * Math.sin(angle) + py * Math.cos(angle) + y,
      ]);

      nodes.push({
        type: "path",
        points: corners,
        closed: true,
        fill: context.rng.pick(context.palette),
      });
    }

    return nodes;
  },
};

export const PNG_MODES: Record<string, PngMode> = {
  bokeh,
  sparkles,
  flare,
  smoke,
  halftone,
  confetti,
};

export type PngModeId = keyof typeof PNG_MODES;
export const PNG_MODE_IDS = Object.keys(PNG_MODES) as PngModeId[];
