import {
  JPG_STYLES,
  type JpgLook,
  type JpgStyleId,
} from "@/engine/jpg/styles";
import { createRng } from "@/engine/rng";
import type { Scene } from "@/engine/scene";
import { tuneHex } from "@/lib/export/tune";

export type JpgSettings = {
  style: JpgStyleId;
  seed: string;
  palette: string[];
  width: number;
  height: number;
  look: JpgLook;
  transparent: boolean;
};

export function buildJpgScene(settings: JpgSettings): Scene {
  const rng = createRng(`${settings.seed}-${settings.style}`);
  const palette = settings.palette.map((hex) =>
    tuneHex(hex, {
      hue: settings.look.hue,
      saturation: settings.look.saturation - 100,
      contrast: settings.look.contrast,
      brightness: settings.look.brightness,
    }),
  );

  return {
    width: settings.width,
    height: settings.height,
    background: settings.transparent
      ? null
      : (palette[0] ?? "#0b0d10"),
    nodes: JPG_STYLES[settings.style].draw({
      rng,
      width: settings.width,
      height: settings.height,
      palette,
      look: settings.look,
      transparent: settings.transparent,
    }),
  };
}
