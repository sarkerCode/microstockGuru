import type { Scene, SceneNode } from "@/engine/scene";

const escape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const q = (value: number) => {
  const rounded = Math.round(value * 1e4) / 1e4;
  return Object.is(rounded, -0) ? "0" : String(rounded);
};

function nodeSvg(node: SceneNode): string {
  switch (node.type) {
    case "group":
      return `<g transform="matrix(${node.transform.map(q).join(" ")})"${node.opacity === undefined ? "" : ` opacity="${q(node.opacity)}"`}>${node.children
        .map(nodeSvg)
        .join("")}</g>`;
    case "rect":
      return `<rect x="${q(node.x)}" y="${q(node.y)}" width="${q(node.w)}" height="${q(node.h)}" fill="${escape(node.fill)}"/>`;
    case "circle":
      return `<circle cx="${q(node.x)}" cy="${q(node.y)}" r="${q(node.r)}" fill="${escape(node.fill)}"${node.stroke ? ` stroke="${escape(node.stroke)}" stroke-width="${q(node.strokeWidth ?? 1)}"` : ""}/>`;
    case "path": {
      const d = `${node.points
        .map(([x, y], index) => `${index === 0 ? "M" : "L"}${q(x)} ${q(y)}`)
        .join(" ")}${node.closed ? " Z" : ""}`;
      const fill = node.fill ? escape(node.fill) : "none";
      const stroke = node.stroke
        ? ` stroke="${escape(node.stroke)}" stroke-width="${q(node.strokeWidth ?? 1)}" stroke-linecap="round" stroke-linejoin="round"`
        : "";
      return `<path d="${d}" fill="${fill}"${stroke}/>`;
    }
    case "text": {
      const anchor =
        node.align === "center"
          ? "middle"
          : node.align === "right"
            ? "end"
            : "start";
      return `<text x="${q(node.x)}" y="${q(node.y)}" font-size="${q(node.fontSize)}" font-family="${escape(node.fontFamily)}" fill="${escape(node.fill)}" text-anchor="${anchor}">${escape(node.text)}</text>`;
    }
  }
}

export function renderSvg(scene: Scene): string {
  const background = scene.background
    ? `<rect width="${q(scene.width)}" height="${q(scene.height)}" fill="${escape(scene.background)}"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${q(scene.width)}" height="${q(scene.height)}" viewBox="0 0 ${q(scene.width)} ${q(scene.height)}">${background}${scene.nodes
    .map(nodeSvg)
    .join("")}</svg>`;
}
