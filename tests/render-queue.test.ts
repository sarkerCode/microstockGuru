import { describe, expect, it } from "vitest";

import { RenderQueue } from "@/lib/render-queue";

describe("render queue", () => {
  it("runs jobs one at a time", async () => {
    const queue = new RenderQueue();
    const events: string[] = [];
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    const first = queue.enqueue("a", async () => {
      events.push("a-start");
      await gate;
      events.push("a-end");
      return "a";
    });
    const second = queue.enqueue("b", async () => {
      events.push("b-start");
      return "b";
    });

    expect(queue.activeId).toBe("a");
    expect(events).toEqual(["a-start"]);

    release();
    await expect(first).resolves.toBe("a");
    await expect(second).resolves.toBe("b");
    expect(events).toEqual(["a-start", "a-end", "b-start"]);
  });

  it("cancels pending jobs", async () => {
    const queue = new RenderQueue();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    const first = queue.enqueue("a", async () => {
      await gate;
      return "a";
    });
    const second = queue.enqueue("b", async () => "b");

    expect(queue.cancel("b")).toBe(true);
    await expect(second).rejects.toThrow("Cancelled b");

    release();
    await expect(first).resolves.toBe("a");
  });

  it("aborts the running job", async () => {
    const queue = new RenderQueue();
    const first = queue.enqueue(
      "a",
      (signal) =>
        new Promise((_, reject) => {
          signal.addEventListener("abort", () => reject(new Error("aborted")));
        }),
    );

    expect(queue.cancel("a")).toBe(true);
    await expect(first).rejects.toThrow("aborted");
  });
});
