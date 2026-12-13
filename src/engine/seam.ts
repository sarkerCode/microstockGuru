export type SeamResult = {
  score: number;
  ok: boolean;
  ratio: number;
  seamDelta: number;
  interiorDelta: number;
};

function roll(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8ClampedArray {
  const dx = Math.floor(width / 2);
  const dy = Math.floor(height / 2);
  const out = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const source = (((y + dy) % height) * width + ((x + dx) % width)) * 4;
      const target = (y * width + x) * 4;
      out[target] = data[source];
      out[target + 1] = data[source + 1];
      out[target + 2] = data[source + 2];
      out[target + 3] = data[source + 3];
    }
  }

  return out;
}

/**
 * Shift test: roll the tile by half, then compare the pixels at the new seam
 * with normal neighbouring pixels. A seamless tile has a seam that is no worse
 * than the interior texture.
 */
export function seamScore(
  image: Uint8ClampedArray,
  width: number,
  height: number,
  options: { threshold?: number } = {},
): SeamResult {
  if (image.length !== width * height * 4) {
    throw new Error("Image data does not match width × height × 4");
  }

  const threshold = options.threshold ?? 2;
  const rolled = roll(image, width, height);
  const seamX = Math.floor(width / 2);
  const seamY = Math.floor(height / 2);

  let seamSum = 0;
  let seamCount = 0;
  let interiorSum = 0;
  let interiorCount = 0;

  const diff = (a: number, b: number) => {
    const i = a * 4;
    const j = b * 4;
    return (
      Math.abs(rolled[i] - rolled[j]) +
      Math.abs(rolled[i + 1] - rolled[j + 1]) +
      Math.abs(rolled[i + 2] - rolled[j + 2]) +
      Math.abs(rolled[i + 3] - rolled[j + 3])
    );
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width - 1; x++) {
      const here = y * width + x;
      const value = diff(here, here + 1);
      if (x === seamX - 1) {
        seamSum += value;
        seamCount++;
      } else {
        interiorSum += value;
        interiorCount++;
      }
    }
  }

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height - 1; y++) {
      const here = y * width + x;
      const value = diff(here, here + width);
      if (y === seamY - 1) {
        seamSum += value;
        seamCount++;
      } else {
        interiorSum += value;
        interiorCount++;
      }
    }
  }

  const seamDelta = seamCount ? seamSum / seamCount : 0;
  const interiorDelta = interiorCount ? interiorSum / interiorCount : 0;
  const ratio = seamDelta / Math.max(interiorDelta, 0.5);
  const score = 1 / (1 + Math.max(0, ratio - 1));

  return {
    score,
    ok: ratio <= threshold,
    ratio,
    seamDelta,
    interiorDelta,
  };
}
