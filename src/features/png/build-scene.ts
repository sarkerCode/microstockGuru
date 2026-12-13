import { PNG_MODES, type PngLook, type PngModeId } from "@/engine/png/modes";
import { createRng } from "@/engine/rng";
import type { Scene } from "@/engine/scene";
import { tuneHex } from "@/lib/export/tune";

export type PngSettings = {
  mode: PngModeId;
  seed: string;
  palette: string[];
  width: number;
  height: number;
  look: PngLook;
};

export function buildPngScene(settings: PngSettings): Scene {
  const rng = createRng(`${settings.seed}-${settings.mode}`);
  const palette = settings.palette.map((hex) =>
    tuneHex(hex, {
      hue: settings.look.hue,
      saturation: settings.look.colorStrength - 100,
    }),
  );

  return {
    width: settings.width,
    height: settings.height,
    background: null,
    nodes: PNG_MODES[settings.mode].draw({
      rng,
      width: settings.width,
      height: settings.height,
      palette,
      look: settings.look,
    }),
  };
}
