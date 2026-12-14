"use client";

import { useEffect, useRef } from "react";

import { buildPatternScene } from "@/features/pattern/build-scene";
import { DEFAULT_RECIPE } from "@/recipe/schema";
import { renderScene } from "@/renderers/canvas";

const RUNS = 10;
const SIZE = 1024;

/**
 * Manual benchmark: renders the reference scene at 1024² and writes the
 * median to the DOM (no CI budget assertion - machines differ).
 */
export function BenchRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const outputRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const output = outputRef.current;
    if (!canvas || !output) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    canvas.width = SIZE;
    canvas.height = SIZE;
    const scene = buildPatternScene(DEFAULT_RECIPE);
    const times: number[] = [];

    for (let run = 0; run < RUNS; run++) {
      context.clearRect(0, 0, SIZE, SIZE);
      const started = performance.now();
      context.save();
      context.scale(SIZE / scene.width, SIZE / scene.height);
      renderScene(context, scene);
      context.restore();
      times.push(performance.now() - started);
    }

    times.sort((a, b) => a - b);
    const median = times[Math.floor(times.length / 2)];
    output.textContent = `${median.toFixed(1)} ms`;
    output.dataset.ms = String(median);
  }, []);

  return (
    <div className="space-y-3 p-6">
      <h1 className="font-heading text-xl font-bold">Render benchmark</h1>
      <p className="text-sm text-muted-foreground">
        1024×1024 reference scene, median of {RUNS} runs (manual bench, not a
        CI gate).
      </p>
      <p ref={outputRef} data-testid="bench-ms" className="font-mono text-2xl">
        ...
      </p>
      <canvas ref={canvasRef} className="max-w-full rounded border" />
    </div>
  );
}
