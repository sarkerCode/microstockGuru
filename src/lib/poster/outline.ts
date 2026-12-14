import opentype from "opentype.js";

import type { Scene, SceneNode } from "@/engine/scene";

export const POSTER_FONT_URL = "/fonts/BebasNeue-Regular.ttf";

export type Polyline = { points: [number, number][]; closed: boolean };

const cubicPoint = (
  t: number,
  start: [number, number],
  control1: [number, number],
  control2: [number, number],
  end: [number, number],
): [number, number] => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * start[0] + b * control1[0] + c * control2[0] + d * end[0],
    a * start[1] + b * control1[1] + c * control2[1] + d * end[1],
  ];
};

const quadraticPoint = (
  t: number,
  start: [number, number],
  control: [number, number],
  end: [number, number],
): [number, number] => {
  const u = 1 - t;
  return [
    u * u * start[0] + 2 * u * t * control[0] + t * t * end[0],
    u * u * start[1] + 2 * u * t * control[1] + t * t * end[1],
  ];
};

/** Font outlines only contain M/L/Q/C/Z; curves become short segments. */
export function flattenCommands(
  commands: opentype.PathCommand[],
  curveSteps = 8,
): Polyline[] {
  const polylines: Polyline[] = [];
  let current: Polyline | null = null;
  let cursor: [number, number] = [0, 0];

  const ensure = (): Polyline => {
    if (!current) {
      current = { points: [cursor], closed: false };
      polylines.push(current);
    }
    return current;
  };

  for (const command of commands) {
    switch (command.type) {
      case "M": {
        cursor = [command.x, command.y];
        current = { points: [cursor], closed: false };
        polylines.push(current);
        break;
      }
      case "L": {
        cursor = [command.x, command.y];
        ensure().points.push(cursor);
        break;
      }
      case "Q": {
        const start = cursor;
        const control: [number, number] = [command.x1, command.y1];
        const end: [number, number] = [command.x, command.y];
        for (let step = 1; step <= curveSteps; step++) {
          ensure().points.push(
            quadraticPoint(step / curveSteps, start, control, end),
          );
        }
        cursor = end;
        break;
      }
      case "C": {
        const start = cursor;
        const control1: [number, number] = [command.x1, command.y1];
        const control2: [number, number] = [command.x2, command.y2];
        const end: [number, number] = [command.x, command.y];
        for (let step = 1; step <= curveSteps; step++) {
          ensure().points.push(
            cubicPoint(step / curveSteps, start, control1, control2, end),
          );
        }
        cursor = end;
        break;
      }
      case "Z": {
        if (current) {
          current.closed = true;
          current = null;
        }
        break;
      }
    }
  }

  return polylines.filter((line) => line.points.length > 1);
}

export function textToPaths(
  font: opentype.Font,
  text: string,
  options: {
    fontSize: number;
    x: number;
    y: number;
    align: "left" | "center" | "right";
    fill: string;
  },
): SceneNode[] {
  if (!text.trim()) return [];

  const path = font.getPath(text, 0, 0, options.fontSize);
  const width = font.getAdvanceWidth(text, options.fontSize);
  const offsetX =
    options.align === "center"
      ? -width / 2
      : options.align === "right"
        ? -width
        : 0;

  return flattenCommands(path.commands).map((line) => ({
    type: "path" as const,
    points: line.points.map(
      ([x, y]) =>
        [options.x + offsetX + x, options.y + y] as [number, number],
    ),
    closed: line.closed,
    fill: options.fill,
  }));
}

/** Replace every text node with path contours (text as outlines). */
export function outlineSceneText(scene: Scene, font: opentype.Font): Scene {
  const outline = (node: SceneNode): SceneNode => {
    if (node.type === "text") {
      return {
        type: "group",
        transform: [1, 0, 0, 1, 0, 0],
        children: textToPaths(font, node.text, {
          fontSize: node.fontSize,
          x: node.x,
          y: node.y,
          align: node.align,
          fill: node.fill,
        }),
      };
    }
    if (node.type === "group") {
      return { ...node, children: node.children.map(outline) };
    }
    return node;
  };

  return { ...scene, nodes: scene.nodes.map(outline) };
}

export async function loadPosterFont(
  url = POSTER_FONT_URL,
  fetchImpl: typeof fetch = fetch,
): Promise<opentype.Font> {
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`Could not load the font (HTTP ${response.status})`);
  }
  return opentype.parse(await response.arrayBuffer());
}
