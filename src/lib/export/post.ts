import { periodicNoise2D } from "@/engine/noise";
import { hashSeed } from "@/engine/rng";

export type GrainField = {
  values: Float32Array;
  cell: number;
  width: number;
  height: number;
};

/** A tileable, seeded grain field. Sampling wraps at the field edges. */
export function createGrainField(
  width: number,
  height: number,
  seed: string,
  amplitude: number,
): GrainField {
  const cell = Math.max(1, Math.round(Math.max(width, height) / 512));
  const fieldWidth = Math.max(1, Math.ceil(width / cell));
  const fieldHeight = Math.max(1, Math.ceil(height / cell));
  const base = hashSeed(seed);
  const values = new Float32Array(fieldWidth * fieldHeight);

  for (let y = 0; y < fieldHeight; y++) {
    for (let x = 0; x < fieldWidth; x++) {
      values[y * fieldWidth + x] =
        (periodicNoise2D(x, y, fieldWidth, fieldHeight, base) - 0.5) *
        amplitude;
    }
  }

  return {
    values,
    cell,
    width: fieldWidth,
    height: fieldHeight,
  };
}

export function applyPostProcessing(
  canvas: HTMLCanvasElement,
  options: { grain: number; blur: number; seed: string },
): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  const { width, height } = canvas;
  if (width === 0 || height === 0) return;

  if (options.blur > 0) {
    const radius = Math.max(
      0.5,
      (options.blur / 100) * Math.max(width, height) * 0.01,
    );

    const padded = document.createElement("canvas");
    padded.width = width * 3;
    padded.height = height * 3;
    const paddedContext = padded.getContext("2d");

    if (paddedContext) {
      for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 3; column++) {
          paddedContext.drawImage(canvas, column * width, row * height);
        }
      }

      const blurred = document.createElement("canvas");
      blurred.width = width;
      blurred.height = height;
      const blurredContext = blurred.getContext("2d");

      if (blurredContext && "filter" in blurredContext) {
        blurredContext.filter = `blur(${radius}px)`;
        blurredContext.drawImage(padded, -width, -height);
        context.clearRect(0, 0, width, height);
        context.drawImage(blurred, 0, 0);
      }
    }
  }

  if (options.grain > 0) {
    const field = createGrainField(
      width,
      height,
      options.seed,
      (options.grain / 100) * 48,
    );
    const image = context.getImageData(0, 0, width, height);
    const data = image.data;

    for (let y = 0; y < height; y++) {
      const gy = Math.min(field.height - 1, Math.floor(y / field.cell));
      for (let x = 0; x < width; x++) {
        const gx = Math.min(field.width - 1, Math.floor(x / field.cell));
        const offset = field.values[gy * field.width + gx];
        const index = (y * width + x) * 4;

        data[index] = Math.max(0, Math.min(255, data[index] + offset));
        data[index + 1] = Math.max(0, Math.min(255, data[index + 1] + offset));
        data[index + 2] = Math.max(0, Math.min(255, data[index + 2] + offset));
      }
    }

    context.putImageData(image, 0, 0);
  }
}
