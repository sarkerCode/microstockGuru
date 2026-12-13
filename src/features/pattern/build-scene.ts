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

function layerNodes(layer: RecipeLayer, recipe: Recipe, palette: string[]) {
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
