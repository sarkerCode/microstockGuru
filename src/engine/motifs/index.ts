import { blob } from "./blob";
import { chevron } from "./chevron";
import { dots } from "./dots";
import { hex } from "./hex";
import { leaf } from "./leaf";
import { ribbon } from "./ribbon";
import type { Motif } from "./types";

export const MOTIFS: Record<string, Motif> = {
  dots,
  blob,
  ribbon,
  leaf,
  hex,
  chevron,
};

export type MotifId = keyof typeof MOTIFS;
export const MOTIF_IDS = Object.keys(MOTIFS) as MotifId[];
export type { Motif, MotifContext } from "./types";
