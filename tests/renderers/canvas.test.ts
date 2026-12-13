import { describe, expect, it, vi } from "vitest";

import type { Scene } from "@/engine/scene";
import { renderScene } from "@/renderers/canvas";

function mockContext() {
  return {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 0,
    lineCap: "",
    lineJoin: "",
    save: vi.fn(),
    restore: vi.fn(),
    transform: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
  };
}

const scene: Scene = {
  width: 100,
  height: 100,
  background: "#ffffff",
  nodes: [
    { type: "rect", x: 10, y: 10, w: 20, h: 20, fill: "#000000" },
    {
      type: "group",
      transform: [1, 0, 0, 1, 5, 5],
      children: [{ type: "circle", x: 5, y: 5, r: 2, fill: "#ff0000" }],
    },
    {
      type: "path",
      points: [
        [0, 0],
        [10, 10],
      ],
      closed: true,
      fill: "#00ff00",
      stroke: "#0000ff",
      strokeWidth: 2,
    },
  ],
};

describe("canvas renderer", () => {
  it("draws the background and every primitive", () => {
    const ctx = mockContext();
    renderScene(ctx as unknown as CanvasRenderingContext2D, scene);

    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 100, 100);
    expect(ctx.fillRect).toHaveBeenCalledWith(10, 10, 20, 20);
    expect(ctx.arc).toHaveBeenCalledWith(5, 5, 2, 0, Math.PI * 2);
    expect(ctx.moveTo).toHaveBeenCalledWith(0, 0);
    expect(ctx.lineTo).toHaveBeenCalledWith(10, 10);
    expect(ctx.closePath).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
  });

  it("applies group transforms", () => {
    const ctx = mockContext();
    renderScene(ctx as unknown as CanvasRenderingContext2D, {
      width: 10,
      height: 10,
      background: null,
      nodes: [
        { type: "group", transform: [1, 0, 0, 1, 5, 5], children: [] },
      ],
    });

    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.transform).toHaveBeenCalledWith(1, 0, 0, 1, 5, 5);
    expect(ctx.restore).toHaveBeenCalled();
  });
});
