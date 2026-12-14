import type { Scene } from "@/engine/scene";

export type RenderRequest = {
  type: "render";
  id: string;
  scene: Scene;
  format?: "png" | "jpg";
  quality?: number;
};

export type CancelRequest = { type: "cancel"; id: string };

export type RenderResponse = {
  id: string;
  blob?: Blob;
  ms: number;
  error?: string;
};

/** Sentinel: the worker has no OffscreenCanvas, so render on the main thread. */
export const WORKER_UNSUPPORTED_ERROR = "OffscreenCanvas is unavailable";
