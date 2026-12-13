function hash2(x: number, y: number, seed: number): number {
  let h = seed ^ Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const wrap = (value: number, period: number) => ((value % period) + period) % period;

export function periodicNoise2D(
  x: number,
  y: number,
  periodX: number,
  periodY: number,
  seed = 0,
): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = fade(x - x0);
  const ty = fade(y - y0);

  const v00 = hash2(wrap(x0, periodX), wrap(y0, periodY), seed);
  const v10 = hash2(wrap(x0 + 1, periodX), wrap(y0, periodY), seed);
  const v01 = hash2(wrap(x0, periodX), wrap(y0 + 1, periodY), seed);
  const v11 = hash2(wrap(x0 + 1, periodX), wrap(y0 + 1, periodY), seed);

  const top = v00 + (v10 - v00) * tx;
  const bottom = v01 + (v11 - v01) * tx;
  return top + (bottom - top) * ty;
}

export function periodicFbm2D(
  x: number,
  y: number,
  periodX: number,
  periodY: number,
  seed = 0,
  octaves = 4,
): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let total = 0;

  for (let octave = 0; octave < octaves; octave++) {
    value +=
      amplitude *
      periodicNoise2D(
        x * frequency,
        y * frequency,
        periodX * frequency,
        periodY * frequency,
        seed + octave * 1013,
      );
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return value / total;
}
