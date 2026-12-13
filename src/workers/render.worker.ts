import type { Scene } from "@/engine/scene";
import { RenderQueue } from "@/lib/render-queue";
import { renderScene } from "@/renderers/canvas";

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

type WorkerScope = {
  onmessage:
    | ((event: MessageEvent<RenderRequest | CancelRequest>) => void)
    | null;
  postMessage: (message: RenderResponse) => void;
};

const queue = new RenderQueue();
const scope = self as unknown as WorkerScope;

scope.onmessage = (event) => {
  const data = event.data;

  if (data.type === "cancel") {
    queue.cancel(data.id);
    return;
  }

  const started = performance.now();

  queue
    .enqueue(data.id, async (signal) => {
      if (typeof OffscreenCanvas === "undefined") {
        throw new Error("OffscreenCanvas is unavailable");
      }

      const canvas = new OffscreenCanvas(data.scene.width, data.scene.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No 2D context");

      renderScene(
        context as unknown as CanvasRenderingContext2D,
        data.scene,
      );
      signal.throwIfAborted();

      return {
        blob: await canvas.convertToBlob({
          type: data.format === "jpg" ? "image/jpeg" : "image/png",
          quality: data.quality,
        }),
      };
    })
    .then(({ blob }) => {
      scope.postMessage({
        id: data.id,
        blob,
        ms: performance.now() - started,
      });
    })
    .catch((error: unknown) => {
      scope.postMessage({
        id: data.id,
        ms: performance.now() - started,
        error: error instanceof Error ? error.message : String(error),
      });
    });
};
