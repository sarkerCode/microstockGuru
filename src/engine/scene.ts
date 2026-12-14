export type Mat2D = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
];

export type SceneNode =
  | {
      type: "group";
      transform: Mat2D;
      opacity?: number;
      children: SceneNode[];
    }
  | { type: "rect"; x: number; y: number; w: number; h: number; fill: string }
  | {
      type: "circle";
      x: number;
      y: number;
      r: number;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: "path";
      points: [number, number][];
      closed: boolean;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      type: "text";
      x: number;
      y: number;
      text: string;
      fontSize: number;
      fontFamily: string;
      fill: string;
      align: "left" | "center" | "right";
    };

export type Scene = {
  width: number;
  height: number;
  background: string | null;
  nodes: SceneNode[];
};

const PRECISION = 1e4;

export const quantize = (value: number) =>
  Math.round(value * PRECISION) / PRECISION;

function canonicalNode(node: SceneNode): unknown {
  switch (node.type) {
    case "group":
      return [
        "g",
        node.transform.map(quantize),
        node.opacity === undefined ? null : quantize(node.opacity),
        node.children.map(canonicalNode),
      ];
    case "rect":
      return [
        "r",
        quantize(node.x),
        quantize(node.y),
        quantize(node.w),
        quantize(node.h),
        node.fill,
      ];
    case "circle":
      return [
        "c",
        quantize(node.x),
        quantize(node.y),
        quantize(node.r),
        node.fill,
        node.stroke ?? null,
        node.strokeWidth === undefined ? null : quantize(node.strokeWidth),
      ];
    case "path":
      return [
        "p",
        node.points.map(([x, y]) => [quantize(x), quantize(y)]),
        node.closed,
        node.fill ?? null,
        node.stroke ?? null,
        node.strokeWidth === undefined ? null : quantize(node.strokeWidth),
      ];
    case "text":
      return [
        "t",
        quantize(node.x),
        quantize(node.y),
        node.text,
        quantize(node.fontSize),
        node.fontFamily,
        node.fill,
        node.align,
      ];
  }
}

function hashString(value: string): string {
  let a = 0x811c9dc5;
  let b = 0x9e3779b9;

  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    a = Math.imul(a ^ code, 0x01000193);
    b = Math.imul(b ^ code, 0x85ebca6b);
  }

  return (
    (a >>> 0).toString(16).padStart(8, "0") +
    (b >>> 0).toString(16).padStart(8, "0")
  );
}

export function hashScene(scene: Scene): string {
  return hashString(
    JSON.stringify({
      width: quantize(scene.width),
      height: quantize(scene.height),
      background: scene.background,
      nodes: scene.nodes.map(canonicalNode),
    }),
  );
}
