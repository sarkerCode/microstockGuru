export type PixelSource = {
  data: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
};

export type PerceptualHash = {
  /** Hash of the image as-is. */
  hash: string;
  /** Hash of the horizontally mirrored image. */
  mirrored: string;
};

const HASH_WIDTH = 9;
const HASH_HEIGHT = 8;
const BIT_WIDTH = HASH_WIDTH - 1;

/** Average luminance per cell of a 9x8 grid (RGBA input, like `ImageData`). */
function cellAverages(pixels: PixelSource): number[] {
  const { data, width, height } = pixels;
  if (width < 1 || height < 1) {
    throw new RangeError("Pixel source must not be empty");
  }
  if (data.length < width * height * 4) {
    throw new RangeError("Pixel source is smaller than its dimensions");
  }

  const sums = new Array<number>(HASH_WIDTH * HASH_HEIGHT).fill(0);
  const counts = new Array<number>(HASH_WIDTH * HASH_HEIGHT).fill(0);

  for (let y = 0; y < height; y++) {
    const cellY = Math.min(
      HASH_HEIGHT - 1,
      Math.floor((y * HASH_HEIGHT) / height),
    );
    for (let x = 0; x < width; x++) {
      const cellX = Math.min(HASH_WIDTH - 1, Math.floor((x * HASH_WIDTH) / width));
      const offset = (y * width + x) * 4;
      const luminance =
        0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2];
      const cell = cellY * HASH_WIDTH + cellX;
      sums[cell] += luminance;
      counts[cell] += 1;
    }
  }

  return sums.map((sum, cell) => (counts[cell] === 0 ? 0 : sum / counts[cell]));
}

/**
 * One bit per horizontal neighbour pair (left brighter than right). With
 * `mirror`, the same comparison runs over the mirrored row, which is exactly
 * what hashing the horizontally flipped image would produce - including ties.
 */
function bitsOf(cells: number[], mirror: boolean): number[] {
  const bits: number[] = [];
  for (let y = 0; y < HASH_HEIGHT; y++) {
    const row = y * HASH_WIDTH;
    for (let step = 0; step < BIT_WIDTH; step++) {
      const left = mirror ? HASH_WIDTH - 1 - step : step;
      const right = mirror ? left - 1 : left + 1;
      bits.push(cells[row + left] > cells[row + right] ? 1 : 0);
    }
  }
  return bits;
}

function bitsToHex(bits: number[]): string {
  let hex = "";
  for (let index = 0; index < bits.length; index += 4) {
    const nibble =
      bits[index] * 8 +
      bits[index + 1] * 4 +
      bits[index + 2] * 2 +
      bits[index + 3];
    hex += nibble.toString(16);
  }
  return hex;
}

export function dHash(pixels: PixelSource): string {
  return bitsToHex(bitsOf(cellAverages(pixels), false));
}

export function mirroredDHash(pixels: PixelSource): string {
  return bitsToHex(bitsOf(cellAverages(pixels), true));
}

/** Both orientations, so flips can be compared without guessing from bits. */
export function dHashPair(pixels: PixelSource): PerceptualHash {
  const cells = cellAverages(pixels);
  return {
    hash: bitsToHex(bitsOf(cells, false)),
    mirrored: bitsToHex(bitsOf(cells, true)),
  };
}

export function hammingDistance(a: string, b: string): number {
  if (a.length !== b.length) {
    throw new Error("Hashes must have the same length");
  }
  let distance = 0;
  for (let index = 0; index < a.length; index++) {
    let xor = Number.parseInt(a[index], 16) ^ Number.parseInt(b[index], 16);
    if (Number.isNaN(xor)) throw new Error(`Invalid hash: ${a} / ${b}`);
    while (xor) {
      distance += xor & 1;
      xor >>= 1;
    }
  }
  return distance;
}

/** Smallest distance across the mirrored orientations. */
export function perceptualDistance(
  a: PerceptualHash,
  b: PerceptualHash,
): number {
  return Math.min(
    hammingDistance(a.hash, b.hash),
    hammingDistance(a.hash, b.mirrored),
    hammingDistance(a.mirrored, b.hash),
  );
}

export const PERCEPTUAL_DUPLICATE_THRESHOLD = 10;

export function isPerceptualDuplicate(
  a: PerceptualHash,
  b: PerceptualHash,
  threshold = PERCEPTUAL_DUPLICATE_THRESHOLD,
): boolean {
  return perceptualDistance(a, b) <= threshold;
}
