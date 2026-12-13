export type PixelSource = {
  data: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
};

const HASH_WIDTH = 9;
const HASH_HEIGHT = 8;
const BIT_WIDTH = HASH_WIDTH - 1;
const BITS = BIT_WIDTH * HASH_HEIGHT;

/**
 * Perceptual difference hash: average luminance per cell of a 9x8 grid,
 * then one bit per horizontal neighbour pair (left brighter than right).
 * Accepts RGBA pixels, which matches `ImageData` from a canvas.
 */
export function dHash(pixels: PixelSource): string {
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

  const bits: number[] = [];
  for (let y = 0; y < HASH_HEIGHT; y++) {
    for (let x = 0; x < BIT_WIDTH; x++) {
      const left = cellAverage(sums, counts, y, x);
      const right = cellAverage(sums, counts, y, x + 1);
      bits.push(left > right ? 1 : 0);
    }
  }

  return bitsToHex(bits);
}

function cellAverage(
  sums: number[],
  counts: number[],
  y: number,
  x: number,
): number {
  const cell = y * HASH_WIDTH + x;
  return counts[cell] === 0 ? 0 : sums[cell] / counts[cell];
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

function hexToBits(hex: string): number[] {
  const bits: number[] = [];
  for (const character of hex.toLowerCase()) {
    const nibble = Number.parseInt(character, 16);
    if (Number.isNaN(nibble)) throw new Error(`Invalid hash: ${hex}`);
    bits.push((nibble >> 3) & 1, (nibble >> 2) & 1, (nibble >> 1) & 1, nibble & 1);
  }
  return bits;
}

/**
 * Hash a mirrored image would produce: reverse each row and invert it.
 * A horizontal flip reverses the comparison direction, so the gradient
 * bits come out complemented.
 */
export function flipHash(hash: string): string {
  const bits = hexToBits(hash);
  if (bits.length !== BITS) throw new Error(`Invalid hash length: ${hash}`);
  const flipped: number[] = [];
  for (let y = 0; y < HASH_HEIGHT; y++) {
    const row = bits.slice(y * BIT_WIDTH, (y + 1) * BIT_WIDTH).reverse();
    for (const bit of row) flipped.push(bit === 1 ? 0 : 1);
  }
  return bitsToHex(flipped);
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

/** Distance that also accepts a horizontally flipped image. */
export function perceptualDistance(a: string, b: string): number {
  return Math.min(hammingDistance(a, b), hammingDistance(a, flipHash(b)));
}

export const PERCEPTUAL_DUPLICATE_THRESHOLD = 10;

export function isPerceptualDuplicate(
  a: string,
  b: string,
  threshold = PERCEPTUAL_DUPLICATE_THRESHOLD,
): boolean {
  return perceptualDistance(a, b) <= threshold;
}
