import { LAYOUTS } from "@/engine/layouts";
import { MOTIFS } from "@/engine/motifs";
import { createRng } from "@/engine/rng";
import type { Mat2D, Scene, SceneNode } from "@/engine/scene";
import {
  applyTransform,
  symmetryTransforms,
  wrappedPositions,
} from "@/engine/symmetry";
import { tuneHex } from "@/lib/export/tune";
import { fontStack } from "@/engine/poster/text";
import type { Recipe, RecipeLayer } from "@/recipe/schema";

const identity: Mat2D = [1, 0, 0, 1, 0, 0];

function withOutline(
  nodes: SceneNode[],
  color: string,
  width: number,
): SceneNode[] {
  if (width <= 0) return nodes;

  return nodes.map((node) => {
    if (node.type === "path" || node.type === "circle") {
      return { ...node, stroke: color, strokeWidth: width };
    }
    if (node.type === "group") {
      return {
        ...node,
        children: withOutline(node.children, color, width),
      };
    }
    return node;
  });
}

function backdropNodes(
  layer: RecipeLayer,
  width: number,
  height: number,
  palette: string[],
): SceneNode[] {
  const type = String(layer.params.backdrop ?? "none");
  if (type === "none") return [];

  const density = Math.max(
    2,
    Math.min(40, Number(layer.params.density ?? 12)),
  );
  const strength =
    Math.max(0, Math.min(100, Number(layer.params.strength ?? 45))) / 100;
  const color = String(layer.params.color ?? palette[1] ?? "#000000");

  const columns = Math.max(2, Math.round(density));
  const rows = Math.max(2, Math.round(density * (height / width)));
  const cellX = width / columns;
  const cellY = height / rows;
  const nodes: SceneNode[] = [];

  if (type === "grid") {
    for (let i = 0; i < columns; i++) {
      nodes.push({ type: "rect", x: i * cellX, y: 0, w: 1, h: height, fill: color });
    }
    for (let j = 0; j < rows; j++) {
      nodes.push({ type: "rect", x: 0, y: j * cellY, w: width, h: 1, fill: color });
    }
  } else if (type === "gingham") {
    const vertical: SceneNode[] = [];
    const horizontal: SceneNode[] = [];

    for (let i = 0; i < columns; i++) {
      vertical.push({ type: "rect", x: i * cellX, y: 0, w: cellX * 0.4, h: height, fill: color });
    }
    for (let j = 0; j < rows; j++) {
      horizontal.push({ type: "rect", x: 0, y: j * cellY, w: width, h: cellY * 0.4, fill: color });
    }

    nodes.push(
      { type: "group", transform: [1, 0, 0, 1, 0, 0], opacity: strength, children: vertical },
      { type: "group", transform: [1, 0, 0, 1, 0, 0], opacity: strength * 0.6, children: horizontal },
    );
  } else if (type === "dots") {
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        nodes.push({
          type: "circle",
          x: (i + 0.5) * cellX,
          y: (j + 0.5) * cellY,
          r: Math.max(1, Math.min(cellX, cellY) * 0.12),
          fill: color,
        });
      }
    }
  } else if (type === "waves") {
    for (let row = 0; row < rows; row++) {
      const y0 = (row + 0.5) * cellY;
      const phase = (row / rows) * Math.PI * 2;
      const points: [number, number][] = Array.from(
        { length: 49 },
        (_, index) => {
          const t = index / 48;
          return [
            t * width,
            y0 + Math.sin(t * Math.PI * 4 + phase) * cellY * 0.35,
          ];
        },
      );

      nodes.push({
        type: "path",
        points,
        closed: false,
        stroke: color,
        strokeWidth: Math.max(1, cellY * 0.08),
      });
    }
  }

  return nodes;
}

function layerNodes(layer: RecipeLayer, recipe: Recipe, palette: string[]) {
  if (layer.kind === "grid") {
    return backdropNodes(layer, recipe.tile.w, recipe.tile.h, palette);
  }
  if (layer.kind === "text") {
    const align: "left" | "center" | "right" =
      layer.params.align === "left" || layer.params.align === "right"
        ? layer.params.align
        : "center";
    const x = Number(layer.params.x ?? recipe.tile.w / 2);
    const y = Number(layer.params.y ?? recipe.tile.h * 0.8);
    const text = String(layer.params.text ?? "Text");
    const fontSize = Math.max(8, Math.min(600, Number(layer.params.fontSize ?? 96)));

    const nodes: SceneNode[] = [];
    if (layer.params.banner === true) {
      const width = text.length * fontSize * 0.6 + fontSize * 0.8;
      const height = fontSize * 1.4;
      const left =
        align === "center" ? x - width / 2 : align === "right" ? x - width : x;
      nodes.push({
        type: "rect",
        x: left,
        y: y - fontSize * 1.1,
        w: width,
        h: height,
        fill: String(layer.params.bannerColor ?? palette[1] ?? "#ffffff"),
      });
    }

    nodes.push({
      type: "text",
      x,
      y,
      text,
      fontSize,
      fontFamily: fontStack(layer.params.font),
      fill: String(layer.params.color ?? palette[0] ?? "#000000"),
      align,
    });
    return nodes;
  }
  if (layer.kind !== "motif") return [];

  const motif = MOTIFS[String(layer.params.motif ?? "dots")];
  if (!motif) return [];

  const rng = createRng(recipe.seed);
  const { w: width, h: height } = recipe.tile;
  const count = Number(layer.params.count ?? 24);
  const size = Number(layer.params.size ?? 120);
  const jitter = Number(layer.params.jitter ?? 0);
  const rotationSpread = Number(layer.params.rotationSpread ?? 100) / 100;
  const outlineWidth = Number(layer.params.outlineWidth ?? 0);

  const layout =
    LAYOUTS[
      String(layer.params.layout ?? "scatter") as keyof typeof LAYOUTS
    ] ?? LAYOUTS.scatter;
  const placements = layout.place({ rng, width, height, count });
  const transforms = symmetryTransforms(recipe.symmetry, width, height);

  const nodes: SceneNode[] = [];

  for (const placement of placements) {
    const motifNodes = withOutline(
      motif.draw({
        rng,
        size: size * placement.scale,
        color: palette[0] ?? "#000000",
        accent: palette[1] ?? palette[0] ?? "#ffffff",
      }),
      palette[2] ?? palette[0] ?? "#000000",
      outlineWidth,
    );

    const radius = size * placement.scale * 1.5;
    const x = placement.x + rng.range(-jitter, jitter);
    const y = placement.y + rng.range(-jitter, jitter);
    const angle = (placement.rotation * rotationSpread * Math.PI) / 180;
    const rotation: Mat2D = [
      Math.cos(angle),
      Math.sin(angle),
      -Math.sin(angle),
      Math.cos(angle),
      0,
      0,
    ];

    for (const transform of transforms) {
      const [tx, ty] = applyTransform(transform, [x, y]);
      const linear: Mat2D = [
        transform[0],
        transform[1],
        transform[2],
        transform[3],
        0,
        0,
      ];

      for (const [wx, wy] of wrappedPositions(tx, ty, width, height)) {
        if (
          wx + radius < 0 ||
          wx - radius > width ||
          wy + radius < 0 ||
          wy - radius > height
        ) {
          continue;
        }

        nodes.push({
          type: "group",
          transform: [1, 0, 0, 1, wx, wy],
          children: [
            {
              type: "group",
              transform: linear,
              children: [
                { type: "group", transform: rotation, children: motifNodes },
              ],
            },
          ],
        });
      }
    }
  }

  return nodes;
}

export function buildPatternScene(recipe: Recipe): Scene {
  const palette = recipe.palette.map((hex) => tuneHex(hex, recipe.tune));

  const nodes: SceneNode[] = [];
  for (const layer of recipe.layers) {
    if (!layer.visible) continue;
    const children = layerNodes(layer, recipe, palette);
    if (children.length === 0) continue;

    nodes.push({
      type: "group",
      transform: identity,
      opacity: layer.opacity,
      children,
    });
  }

  return {
    width: recipe.tile.w,
    height: recipe.tile.h,
    background:
      recipe.background.type === "solid" ? recipe.background.color : null,
    nodes,
  };
}
