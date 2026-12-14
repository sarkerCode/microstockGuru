import { renderScene } from "@/renderers/canvas";

import {
  WORKER_UNSUPPORTED_ERROR,
  type RenderRequest,
  type RenderResponse,
} from "@/workers/protocol";

export type RenderJob = Omit<RenderRequest, "type">;

export type RenderOutcome = {
  id: string;
  blob: Blob;
  ms: number;
  /** True when the main thread rendered because the worker could not. */
  fallback: boolean;
};

export type FallbackRenderer = (job: RenderJob) => Promise<RenderOutcome>;

export type WorkerLike = {
  postMessage: (message: RenderRequest | { type: "cancel"; id: string }) => void;
  terminate: () => void;
  addEventListener: (
    type: "message",
    listener: (event: MessageEvent<RenderResponse>) => void,
  ) => void;
  removeEventListener: (
    type: "message",
    listener: (event: MessageEvent<RenderResponse>) => void,
  ) => void;
};

/**
 * Drives the render worker. When the worker reports that it has no
 * OffscreenCanvas (older Safari/Firefox), the same job is rendered on the
 * main thread instead.
 */
export function createRenderSession(
  worker: WorkerLike,
  fallback: FallbackRenderer,
) {
  return {
    render(job: RenderJob): Promise<RenderOutcome> {
      return new Promise<RenderOutcome>((resolve, reject) => {
        const onMessage = (event: MessageEvent<RenderResponse>) => {
          const data = event.data;
          if (data.id !== job.id) return;
          worker.removeEventListener("message", onMessage);

          if (data.blob) {
            resolve({
              id: data.id,
              blob: data.blob,
              ms: data.ms,
              fallback: false,
            });
            return;
          }
          if (data.error === WORKER_UNSUPPORTED_ERROR) {
            fallback(job).then(resolve, reject);
            return;
          }
          reject(new Error(data.error ?? "Render failed"));
        };

        worker.addEventListener("message", onMessage);
        worker.postMessage({ type: "render", ...job });
      });
    },
    cancel(id: string): void {
      worker.postMessage({ type: "cancel", id });
    },
    dispose(): void {
      worker.terminate();
    },
  };
}

/** Main-thread renderer used when the worker has no OffscreenCanvas. */
export async function renderOnMainThread(
  job: RenderJob,
): Promise<RenderOutcome> {
  const started = performance.now();

  const canvas = document.createElement("canvas");
  canvas.width = job.scene.width;
  canvas.height = job.scene.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No 2D context");

  renderScene(context, job.scene);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(
      resolve,
      job.format === "jpg" ? "image/jpeg" : "image/png",
      job.quality,
    ),
  );
  if (!blob) throw new Error("Could not encode the image");

  return {
    id: job.id,
    blob,
    ms: performance.now() - started,
    fallback: true,
  };
}
