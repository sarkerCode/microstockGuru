import type { Mat2D, Scene, SceneNode } from "./scene";

export type Box = { x: number; y: number; w: number; h: number };

type Bounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

const identity: Mat2D = [1, 0, 0, 1, 0, 0];

const multiply = (a: Mat2D, b: Mat2D): Mat2D => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];

const empty = (): Bounds => ({
  minX: Infinity,
  minY: Infinity,
  maxX: -Infinity,
  maxY: -Infinity,
});

const addPoint = (bounds: Bounds, x: number, y: number) => {
  bounds.minX = Math.min(bounds.minX, x);
  bounds.minY = Math.min(bounds.minY, y);
  bounds.maxX = Math.max(bounds.maxX, x);
  bounds.maxY = Math.max(bounds.maxY, y);
};

const merge = (a: Bounds, b: Bounds): Bounds => ({
  minX: Math.min(a.minX, b.minX),
  minY: Math.min(a.minY, b.minY),
  maxX: Math.max(a.maxX, b.maxX),
  maxY: Math.max(a.maxY, b.maxY),
});

const apply = (matrix: Mat2D, x: number, y: number): [number, number] => [
  matrix[0] * x + matrix[2] * y + matrix[4],
  matrix[1] * x + matrix[3] * y + matrix[5],
];

const scaleOf = (matrix: Mat2D) =>
  Math.max(
    Math.hypot(matrix[0], matrix[1]),
    Math.hypot(matrix[2], matrix[3]),
  );

function nodeBounds(node: SceneNode, transform: Mat2D): Bounds {
  const bounds = empty();

  switch (node.type) {
    case "group": {
      const next = multiply(transform, node.transform);
      let merged = empty();
      for (const child of node.children) {
        merged = merge(merged, nodeBounds(child, next));
      }
      return merged;
    }
    case "rect": {
      for (const [x, y] of [
        [node.x, node.y],
        [node.x + node.w, node.y],
        [node.x + node.w, node.y + node.h],
        [node.x, node.y + node.h],
      ]) {
        addPoint(bounds, ...apply(transform, x, y));
      }
      return bounds;
    }
    case "circle": {
      const [x, y] = apply(transform, node.x, node.y);
      const radius = node.r * scaleOf(transform);
      addPoint(bounds, x - radius, y - radius);
      addPoint(bounds, x + radius, y + radius);
      return bounds;
    }
    case "path": {
      for (const [x, y] of node.points) {
        addPoint(bounds, ...apply(transform, x, y));
      }
      return bounds;
    }
    case "text": {
      // Approximation: average glyph width ~0.6em, baseline at y.
      const width = node.text.length * node.fontSize * 0.6;
      const left =
        node.align === "center"
          ? node.x - width / 2
          : node.align === "right"
            ? node.x - width
            : node.x;
      const top = node.y - node.fontSize;
      for (const [x, y] of [
        [left, top],
        [left + width, top],
        [left + width, node.y],
        [left, node.y],
      ]) {
        addPoint(bounds, ...apply(transform, x, y));
      }
      return bounds;
    }
  }
}

export function sceneBounds(scene: Scene): Box | null {
  let merged = empty();
  for (const node of scene.nodes) {
    merged = merge(merged, nodeBounds(node, identity));
  }

  if (!Number.isFinite(merged.minX)) return null;

  return {
    x: merged.minX,
    y: merged.minY,
    w: merged.maxX - merged.minX,
    h: merged.maxY - merged.minY,
  };
}
