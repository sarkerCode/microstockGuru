import { temporal } from "zundo";
import { create } from "zustand";

import {
  JPG_STYLE_IDS,
  type JpgLook,
  type JpgStyleId,
} from "@/engine/jpg/styles";
import { PALETTE_PRESETS } from "@/engine/palette";

export type JpgEffects = { grain: number; vignette: number; handmade: number };
export type JpgShape =
  | "1:1"
  | "4:5"
  | "16:9"
  | "9:16"
  | "3:2"
  | "2:3"
  | "3:4"
  | "4:3"
  | "custom";

type Settings = {
  style: JpgStyleId;
  seed: string;
  palette: string[];
  look: JpgLook;
  effects: JpgEffects;
  shape: JpgShape;
  custom: { w: number; h: number };
  longSide: number;
  transparent: boolean;
  quality: number;
};

type JpgState = Settings & {
  set: (patch: Partial<Settings>) => void;
  surprise: () => void;
  reset: () => void;
};

const initial: Settings = {
  style: "silk",
  seed: "jpg-1",
  palette: ["#0b0d10", "#c6f24e", "#f5f5f2", "#f59e0b", "#fb7185"],
  look: {
    count: 100,
    size: 100,
    lines: 100,
    hue: 0,
    saturation: 100,
    contrast: 0,
    brightness: 0,
  },
  effects: { grain: 0, vignette: 0, handmade: 0 },
  shape: "3:2",
  custom: { w: 900, h: 600 },
  longSide: 4000,
  transparent: false,
  quality: 92,
};

const pick = <T>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)];

export const useJpg = create<JpgState>()(
  temporal(
    (set) => ({
      ...initial,
      set: (patch) => set(patch),
      surprise: () =>
        set({
          style: pick(JPG_STYLE_IDS),
          palette: pick(PALETTE_PRESETS).colors,
          seed: `jpg-${Math.floor(Math.random() * 1_000_000)}`,
          look: {
            count: Math.round(50 + Math.random() * 100),
            size: Math.round(50 + Math.random() * 100),
            lines: Math.round(50 + Math.random() * 100),
            hue: Math.round(Math.random() * 360 - 180),
            saturation: Math.round(80 + Math.random() * 80),
            contrast: Math.round(Math.random() * 40 - 20),
            brightness: Math.round(Math.random() * 20 - 10),
          },
          effects: {
            grain: Math.round(Math.random() * 30),
            vignette: Math.round(Math.random() * 30),
            handmade: 0,
          },
        }),
      reset: () => set(initial),
    }),
    { limit: 50 },
  ),
);
