import { parseHex } from "@/engine/color";

export type KeyMethod = "smart" | "hard";
export type KeyColorMode = "orig" | "white" | "black" | "custom";

export type KeyOptions = {
  method: KeyMethod;
  cleanup?: number;
  density?: number;
  opacity?: number;
  colorMode?: KeyColorMode;
  customColor?: string;
  fade?: number;
};

export type KeyStats = {
  visible: number;
  semi: number;
  faint: number;
  edge: number;
  bounds: { x: number; y: number; w: number; h: number } | null;
};

/** Key a canvas image in place: brightness becomes alpha (smart) or a hard cutoff. */
export function keyImage(
  image: { data: Uint8ClampedArray; width: number; height: number },
  options: KeyOptions,
): KeyStats {
  const { data, width, height } = image;
  const cleanup = options.cleanup ?? 0;
  const density = Math.max(10, options.density ?? 100);
  const opacity = Math.max(0, Math.min(100, options.opacity ?? 100)) / 100;
  const fade = Math.max(0, Math.min(100, options.fade ?? 0)) / 100;
  const colorMode = options.colorMode ?? "orig";
  const custom = options.customColor
    ? parseHex(options.customColor)
    : { r: 255, g: 255, b: 255 };

  const gamma = 100 / density;
  const threshold = (cleanup / 60) * 96;
  const hardThreshold = 8 + cleanup * 2;
  const fadePx = fade * Math.min(width, height) * 0.5;

  let visible = 0;
  let semi = 0;
  let faint = 0;
  let edge = 0;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const sourceAlpha = data[i + 3];
      const max = Math.max(r, g, b);

      let alpha: number;
      if (options.method === "smart") {
        alpha = max === 0 ? 0 : 255 * Math.pow(max / 255, gamma);
        if (alpha <= threshold) alpha = 0;
      } else {
        alpha = max <= hardThreshold ? 0 : 255;
      }

      alpha *= (sourceAlpha / 255) * opacity;

      if (fadePx > 0 && alpha > 0) {
        const distance = Math.min(x, y, width - 1 - x, height - 1 - y);
        alpha *= Math.min(1, distance / fadePx);
      }

      if (alpha < 0.5) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 0;
        continue;
      }

      if (colorMode === "orig") {
        if (options.method === "smart" && max > 0) {
          const normalize = 255 / max;
          data[i] = Math.min(255, r * normalize);
          data[i + 1] = Math.min(255, g * normalize);
          data[i + 2] = Math.min(255, b * normalize);
        }
      } else if (colorMode === "white") {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      } else if (colorMode === "black") {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
      } else {
        data[i] = custom.r;
        data[i + 1] = custom.g;
        data[i + 2] = custom.b;
      }

      data[i + 3] = alpha;
      visible++;
      if (alpha < 250) semi++;
      if (alpha < 10) faint++;
      if (alpha > 40 && (x === 0 || y === 0 || x === width - 1 || y === height - 1)) {
        edge++;
      }
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }

  return {
    visible,
    semi,
    faint,
    edge,
    bounds: x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 },
  };
}
