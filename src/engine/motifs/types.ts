import type { Rng } from "../rng";
import type { SceneNode } from "../scene";

export type MotifContext = {
  rng: Rng;
  size: number;
  color: string;
  accent: string;
};

export type Motif = {
  id: string;
  label: string;
  draw: (context: MotifContext) => SceneNode[];
};
