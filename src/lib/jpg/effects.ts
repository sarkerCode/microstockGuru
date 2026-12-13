import { applyPostProcessing } from "@/lib/export/post";

export function applyVignette(canvas: HTMLCanvasElement, strength: number) {
  if (strength <= 0) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const { width, height } = canvas;
  const gradient = context.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.3,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75,
  );
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(
    1,
    `rgba(0,0,0,${Math.min(0.9, strength / 100)})`,
  );

  context.save();
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.restore();
}

export function applyJpgFinish(
  canvas: HTMLCanvasElement,
  options: { grain: number; vignette: number; handmade: number; seed: string },
) {
  applyVignette(canvas, options.vignette);

  const grain = Math.min(100, options.grain + options.handmade * 0.5);
  if (grain > 0) {
    applyPostProcessing(canvas, { grain, blur: 0, seed: options.seed });
  }
}
