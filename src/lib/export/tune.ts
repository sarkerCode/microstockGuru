import { oklchToHex, parseHex, rgbToOklch } from "@/engine/color";

export type Tune = {
  hue?: number;
  saturation?: number;
  contrast?: number;
  brightness?: number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function tuneHex(hex: string, tune: Tune = {}): string {
  const base = rgbToOklch(parseHex(hex));

  const saturation = 1 + (tune.saturation ?? 0) / 100;
  const contrast = 1 + (tune.contrast ?? 0) / 100;
  const brightness = (tune.brightness ?? 0) / 100;

  const lightness = clamp(
    (base.l - 0.5) * contrast + 0.5 + brightness * 0.25,
    0,
    1,
  );

  return oklchToHex({
    l: lightness,
    c: Math.max(0, base.c * saturation),
    h: (base.h + (tune.hue ?? 0) + 360) % 360,
  });
}
