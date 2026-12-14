import type { Scene, SceneNode } from "@/engine/scene";

function drawNode(ctx: CanvasRenderingContext2D, node: SceneNode): void {
  switch (node.type) {
    case "group": {
      ctx.save();
      ctx.transform(...node.transform);
      if (node.opacity !== undefined) ctx.globalAlpha *= node.opacity;
      for (const child of node.children) drawNode(ctx, child);
      ctx.restore();
      break;
    }
    case "rect": {
      ctx.fillStyle = node.fill;
      ctx.fillRect(node.x, node.y, node.w, node.h);
      break;
    }
    case "circle": {
      ctx.fillStyle = node.fill;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      ctx.fill();
      if (node.stroke) {
        ctx.strokeStyle = node.stroke;
        ctx.lineWidth = node.strokeWidth ?? 1;
        ctx.stroke();
      }
      break;
    }
    case "path": {
      ctx.beginPath();
      node.points.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      if (node.closed) ctx.closePath();

      if (node.fill) {
        ctx.fillStyle = node.fill;
        ctx.fill();
      }
      if (node.stroke) {
        ctx.strokeStyle = node.stroke;
        ctx.lineWidth = node.strokeWidth ?? 1;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      }
      break;
    }
    case "text": {
      ctx.fillStyle = node.fill;
      ctx.font = `${node.fontSize}px ${node.fontFamily}`;
      ctx.textAlign = node.align;
      ctx.textBaseline = "alphabetic";
      ctx.fillText(node.text, node.x, node.y);
      break;
    }
  }
}

export function renderScene(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
): void {
  if (scene.background) {
    ctx.save();
    ctx.fillStyle = scene.background;
    ctx.fillRect(0, 0, scene.width, scene.height);
    ctx.restore();
  }

  for (const node of scene.nodes) drawNode(ctx, node);
}
