import { describe, expect, it, vi } from "vitest";

import {
  createRenderSession,
  type RenderJob,
  type RenderOutcome,
  type WorkerLike,
} from "@/lib/render-client";
import type { Scene } from "@/engine/scene";
import type { RenderRequest, RenderResponse } from "@/workers/protocol";
import { WORKER_UNSUPPORTED_ERROR } from "@/workers/protocol";

const scene: Scene = {
  width: 10,
  height: 10,
  background: null,
  nodes: [{ type: "rect", x: 0, y: 0, w: 1, h: 1, fill: "#000000" }],
};

const job: RenderJob = { id: "job-1", scene, format: "png" };

class FakeWorker implements WorkerLike {
  messages: (RenderRequest | { type: "cancel"; id: string })[] = [];
  terminated = false;
  private listeners = new Set<(event: MessageEvent<RenderResponse>) => void>();

  postMessage(message: RenderRequest | { type: "cancel"; id: string }) {
    this.messages.push(message);
  }

  terminate() {
    this.terminated = true;
  }

  addEventListener(
    _type: "message",
    listener: (event: MessageEvent<RenderResponse>) => void,
  ) {
    this.listeners.add(listener);
  }

  removeEventListener(
    _type: "message",
    listener: (event: MessageEvent<RenderResponse>) => void,
  ) {
    this.listeners.delete(listener);
  }

  get listenerCount() {
    return this.listeners.size;
  }

  reply(data: RenderResponse) {
    for (const listener of [...this.listeners]) {
      listener({ data } as MessageEvent<RenderResponse>);
    }
  }
}

const fallbackOutcome = async (target: RenderJob): Promise<RenderOutcome> => ({
  id: target.id,
  blob: new Blob(["fallback"]),
  ms: 1,
  fallback: true,
});

describe("render client", () => {
  it("resolves a worker render", async () => {
    const worker = new FakeWorker();
    const fallback = vi.fn();
    const session = createRenderSession(worker, fallback);

    const promise = session.render(job);
    expect(worker.messages[0]).toMatchObject({ type: "render", id: "job-1" });

    worker.reply({ id: "job-1", blob: new Blob(["png"]), ms: 12 });
    await expect(promise).resolves.toMatchObject({ id: "job-1", ms: 12, fallback: false });
    expect(fallback).not.toHaveBeenCalled();
    expect(worker.listenerCount).toBe(0);
  });

  it("falls back to the main thread when OffscreenCanvas is missing", async () => {
    const worker = new FakeWorker();
    const fallback = vi.fn(fallbackOutcome);
    const session = createRenderSession(worker, fallback);

    const promise = session.render(job);
    worker.reply({ id: "job-1", ms: 3, error: WORKER_UNSUPPORTED_ERROR });

    await expect(promise).resolves.toMatchObject({ fallback: true });
    expect(fallback).toHaveBeenCalledWith(job);
  });

  it("rejects other worker errors", async () => {
    const worker = new FakeWorker();
    const session = createRenderSession(worker, vi.fn(fallbackOutcome));

    const promise = session.render(job);
    worker.reply({ id: "job-1", ms: 3, error: "No 2D context" });
    await expect(promise).rejects.toThrow("No 2D context");
  });

  it("ignores replies for other jobs", async () => {
    const worker = new FakeWorker();
    const session = createRenderSession(worker, vi.fn(fallbackOutcome));

    const promise = session.render(job);
    worker.reply({ id: "other", blob: new Blob(["x"]), ms: 1 });
    expect(worker.listenerCount).toBe(1);

    worker.reply({ id: "job-1", blob: new Blob(["png"]), ms: 2 });
    await expect(promise).resolves.toMatchObject({ id: "job-1" });
  });

  it("posts cancels and terminates on dispose", () => {
    const worker = new FakeWorker();
    const session = createRenderSession(worker, vi.fn(fallbackOutcome));

    session.cancel("job-9");
    expect(worker.messages[0]).toEqual({ type: "cancel", id: "job-9" });

    session.dispose();
    expect(worker.terminated).toBe(true);
  });
});
