import { parseHex, toHex } from "../color";
import { periodicNoise2D } from "../noise";
import { hashSeed, type Rng } from "../rng";
import type { SceneNode } from "../scene";

export type JpgLook = {
  count: number;
  size: number;
  lines: number;
  hue: number;
  saturation: number;
  contrast: number;
  brightness: number;
};

export type JpgDrawContext = {
  rng: Rng;
  width: number;
  height: number;
  palette: string[];
  look: JpgLook;
  transparent: boolean;
};

export type JpgStyle = {
  id: string;
  label: string;
  category: string;
  draw: (context: JpgDrawContext) => SceneNode[];
};

const identity: [number, number, number, number, number, number] = [
  1, 0, 0, 1, 0, 0,
];

const mix = (a: string, b: string, t: number) => {
  const from = parseHex(a);
  const to = parseHex(b);
  return toHex({
    r: from.r + (to.r - from.r) * t,
    g: from.g + (to.g - from.g) * t,
    b: from.b + (to.b - from.b) * t,
  });
};

function bands(
  context: JpgDrawContext,
  colors: string[],
  horizontal = false,
  count = 48,
): SceneNode[] {
  const safe = colors.length > 1 ? colors : [colors[0], colors[0]];
  const nodes: SceneNode[] = [];

  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const scaled = t * (safe.length - 1);
    const index = Math.min(safe.length - 2, Math.floor(scaled));
    const fill = mix(safe[index], safe[index + 1], scaled - index);

    nodes.push(
      horizontal
        ? {
            type: "rect",
            x: 0,
            y: (i / count) * context.height,
            w: context.width,
            h: context.height / count + 1,
            fill,
          }
        : {
            type: "rect",
            x: (i / count) * context.width,
            y: 0,
            w: context.width / count + 1,
            h: context.height,
            fill,
          },
    );
  }

  return nodes;
}

const base = (
  context: JpgDrawContext,
  colors: string[],
  horizontal = false,
  count = 48,
) => (context.transparent ? [] : bands(context, colors, horizontal, count));

const colorAt = (context: JpgDrawContext, index: number) =>
  context.palette[index % context.palette.length] ?? "#ffffff";

export const silk: JpgStyle = {
  id: "silk",
  label: "Silk lines",
  category: "Flowing",
  draw: (context) => {
    const nodes = base(context, [
      context.palette[0],
      colorAt(context, 2),
      context.palette[0],
    ], false, 32);

    const lines = Math.round((70 * context.look.lines) / 100);
    for (let i = 0; i < lines; i++) {
      const y = (i / lines) * context.height;
      const amplitude = context.height * 0.06 * (context.look.size / 100);
      const points: [number, number][] = [];

      for (let step = 0; step <= 64; step++) {
        const t = step / 64;
        points.push([
          t * context.width,
          y +
            Math.sin(t * Math.PI * 4 + i * 0.18) * amplitude +
            Math.sin(t * Math.PI * 10 + i * 0.07) * amplitude * 0.3,
        ]);
      }

      nodes.push({
        type: "path",
        points,
        closed: false,
        stroke: colorAt(context, i),
        strokeWidth: context.rng.range(0.4, 1.8),
      });
    }

    return nodes;
  },
};

export const aurora: JpgStyle = {
  id: "aurora",
  label: "Aurora veils",
  category: "Light",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], "#000000"], false, 24);
    const veils = Math.round(6 * (context.look.count / 100)) + 2;

    for (let i = 0; i < veils; i++) {
      const y = context.height * context.rng.range(0.1, 0.9);
      const amplitude =
        context.height * context.rng.range(0.05, 0.2) * (context.look.size / 100);
      const lower: [number, number][] = [];
      const upper: [number, number][] = [];

      for (let step = 0; step <= 48; step++) {
        const t = step / 48;
        const wave = y + Math.sin(t * Math.PI * 2 + i) * amplitude;
        lower.push([t * context.width, wave]);
        upper.push([t * context.width, wave - context.height * 0.1]);
      }

      nodes.push({
        type: "group",
        transform: identity,
        opacity: 0.14,
        children: [
          {
            type: "path",
            points: [...lower, ...[...upper].reverse()],
            closed: true,
            fill: colorAt(context, i),
          },
        ],
      });
    }

    return nodes;
  },
};

export const topography: JpgStyle = {
  id: "topography",
  label: "Topography",
  category: "Organic",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], colorAt(context, 2)], false, 24);
    const rings = Math.round((18 * context.look.count) / 100) + 3;
    const seed = hashSeed(`topo-${context.rng()}`);

    for (let ring = 0; ring < rings; ring++) {
      const radius =
        (ring / rings) * Math.min(context.width, context.height) * 0.55 *
          (context.look.size / 100) + 10;
      const points: [number, number][] = [];

      for (let step = 0; step <= 64; step++) {
        const angle = (step / 64) * Math.PI * 2;
        const noise = periodicNoise2D(
          Math.cos(angle) * 2 + 2,
          Math.sin(angle) * 2 + 2,
          8,
          8,
          seed + ring,
        );
        const scale = 0.8 + noise * 0.4;
        points.push([
          context.width / 2 + Math.cos(angle) * radius * scale,
          context.height / 2 + Math.sin(angle) * radius * scale,
        ]);
      }

      nodes.push({
        type: "path",
        points,
        closed: true,
        stroke: colorAt(context, ring),
        strokeWidth: context.rng.range(0.4, 1.2),
      });
    }

    return nodes;
  },
};

export const paper: JpgStyle = {
  id: "paper",
  label: "Paper grain",
  category: "Texture",
  draw: (context) => {
    const nodes = base(context, [colorAt(context, 2), context.palette[0]], false, 32);
    const fibers: SceneNode[] = [];
    const count = Math.round((1200 * context.look.count) / 100);

    for (let i = 0; i < count; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const length = context.rng.range(2, 10);
      fibers.push({
        type: "path",
        points: [
          [x, y],
          [x + length, y + context.rng.range(-1, 1)],
        ],
        closed: false,
        stroke: colorAt(context, i),
        strokeWidth: 0.6,
      });
    }

    nodes.push({
      type: "group",
      transform: identity,
      opacity: 0.08,
      children: fibers,
    });

    return nodes;
  },
};

export const halftone: JpgStyle = {
  id: "halftone",
  label: "Halftone",
  category: "Geometric",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], colorAt(context, 2)], false, 24);
    const columns = Math.round((60 * context.look.count) / 100) + 8;
    const cell = context.width / columns;
    const rows = Math.ceil(context.height / cell);
    const seed = hashSeed("jpg-halftone");

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const noise = periodicNoise2D(column * 0.15, row * 0.15, 10, 10, seed);
        nodes.push({
          type: "circle",
          x: (column + 0.5) * cell,
          y: (row + 0.5) * cell,
          r: cell * 0.5 * noise,
          fill: colorAt(context, column + row),
        });
      }
    }

    return nodes;
  },
};

export const marble: JpgStyle = {
  id: "marble",
  label: "Marble veins",
  category: "Organic",
  draw: (context) => {
    const nodes = base(context, [
      context.palette[0],
      colorAt(context, 2),
      context.palette[0],
    ], true, 32);
    const seed = hashSeed("marble");
    const veins = Math.round((40 * context.look.lines) / 100) + 4;

    for (let i = 0; i < veins; i++) {
      const y = (i / veins) * context.height;
      const points: [number, number][] = [];

      for (let step = 0; step <= 64; step++) {
        const t = step / 64;
        const noise = periodicNoise2D(t * 4, i * 0.2, 8, 8, seed);
        points.push([t * context.width, y + (noise - 0.5) * context.height * 0.25]);
      }

      nodes.push({
        type: "path",
        points,
        closed: false,
        stroke: colorAt(context, i),
        strokeWidth: context.rng.range(0.5, 2),
      });
    }

    return nodes;
  },
};

export const waves: JpgStyle = {
  id: "waves",
  label: "Line waves",
  category: "Flowing",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], colorAt(context, 2)], false, 24);
    const lines = Math.round((50 * context.look.lines) / 100) + 4;

    for (let i = 0; i < lines; i++) {
      const y = (i / lines) * context.height;
      const points: [number, number][] = [];

      for (let step = 0; step <= 64; step++) {
        const t = step / 64;
        points.push([
          t * context.width,
          y +
            Math.sin(t * Math.PI * 6 + i * 0.2) *
              context.height *
              0.03 *
              (context.look.size / 100),
        ]);
      }

      nodes.push({
        type: "path",
        points,
        closed: false,
        stroke: colorAt(context, i),
        strokeWidth: context.rng.range(0.4, 1.4),
      });
    }

    return nodes;
  },
};

export const bloom: JpgStyle = {
  id: "bloom",
  label: "Bloom",
  category: "Light",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], "#000000"], false, 24);
    const blooms = Math.round((10 * context.look.count) / 100) + 1;

    for (let i = 0; i < blooms; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const radius =
        Math.min(context.width, context.height) *
        context.rng.range(0.06, 0.2) *
        (context.look.size / 100);

      for (const [factor, opacity] of [
        [1.6, 0.06],
        [1, 0.12],
        [0.45, 0.3],
      ] as const) {
        nodes.push({
          type: "group",
          transform: [1, 0, 0, 1, x, y],
          opacity,
          children: [
            {
              type: "circle",
              x: 0,
              y: 0,
              r: radius * factor,
              fill: colorAt(context, i),
            },
          ],
        });
      }
    }

    return nodes;
  },
};

export const starburst: JpgStyle = {
  id: "starburst",
  label: "Starburst",
  category: "Light",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], colorAt(context, 2)], false, 24);
    const cx = context.width / 2;
    const cy = context.height / 2;
    const rays = Math.round((80 * context.look.count) / 100) + 8;

    for (const [factor, opacity] of [
      [0.2, 0.08],
      [0.1, 0.15],
      [0.04, 0.4],
    ] as const) {
      nodes.push({
        type: "group",
        transform: [1, 0, 0, 1, cx, cy],
        opacity,
        children: [
          {
            type: "circle",
            x: 0,
            y: 0,
            r: Math.min(context.width, context.height) * factor,
            fill: colorAt(context, 1),
          },
        ],
      });
    }

    for (let i = 0; i < rays; i++) {
      const angle = context.rng.range(0, Math.PI * 2);
      const length =
        context.rng.range(0.2, 0.7) * Math.max(context.width, context.height);

      nodes.push({
        type: "path",
        points: [
          [cx, cy],
          [cx + Math.cos(angle) * length, cy + Math.sin(angle) * length],
        ],
        closed: false,
        stroke: colorAt(context, i),
        strokeWidth: context.rng.range(0.3, 1.5),
      });
    }

    return nodes;
  },
};

export const contour: JpgStyle = {
  id: "contour",
  label: "Contour glow",
  category: "Organic",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], context.palette[1] ?? context.palette[0]], false, 24);
    const rings = Math.round((14 * context.look.count) / 100) + 4;

    for (let ring = 0; ring < rings; ring++) {
      const radius =
        (ring / rings) * Math.min(context.width, context.height) * 0.6;
      const points: [number, number][] = [];

      for (let step = 0; step <= 64; step++) {
        const angle = (step / 64) * Math.PI * 2;
        const wobble =
          1 + Math.sin(angle * 3 + ring) * 0.08 * (context.look.size / 100);
        points.push([
          context.width / 2 + Math.cos(angle) * radius * wobble,
          context.height / 2 + Math.sin(angle) * radius * wobble,
        ]);
      }

      nodes.push({
        type: "path",
        points,
        closed: true,
        stroke: colorAt(context, ring),
        strokeWidth: context.rng.range(0.5, 2),
      });
    }

    return nodes;
  },
};

export const mesh: JpgStyle = {
  id: "mesh",
  label: "Gradient mesh",
  category: "Geometric",
  draw: (context) => {
    const horizontal = base(context, context.palette.slice(0, 3), false, 48);
    const vertical = bands(
      context,
      [colorAt(context, 2), colorAt(context, 1)],
      true,
      48,
    );

    return [
      ...horizontal,
      {
        type: "group",
        transform: identity,
        opacity: 0.35,
        children: vertical,
      },
    ];
  },
};

export const noiseField: JpgStyle = {
  id: "noiseField",
  label: "Noise field",
  category: "Texture",
  draw: (context) => {
    const nodes = base(context, [context.palette[0], colorAt(context, 2)], false, 32);
    const seed = hashSeed("noise-field");
    const dots: SceneNode[] = [];
    const count = Math.round((800 * context.look.count) / 100);

    for (let i = 0; i < count; i++) {
      const x = context.rng.range(0, context.width);
      const y = context.rng.range(0, context.height);
      const noise = periodicNoise2D(x / 40, y / 40, 10, 10, seed);
      if (noise < 0.55) continue;

      dots.push({
        type: "circle",
        x,
        y,
        r: context.rng.range(0.5, 2.5),
        fill: colorAt(context, i),
      });
    }

    nodes.push({
      type: "group",
      transform: identity,
      opacity: 0.5,
      children: dots,
    });

    return nodes;
  },
};

export const JPG_STYLES: Record<string, JpgStyle> = {
  silk,
  aurora,
  topography,
  paper,
  halftone,
  marble,
  waves,
  bloom,
  starburst,
  contour,
  mesh,
  noiseField,
};

export type JpgStyleId = keyof typeof JPG_STYLES;
export const JPG_STYLE_IDS = Object.keys(JPG_STYLES) as JpgStyleId[];
