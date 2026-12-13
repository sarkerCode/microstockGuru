export type Rng = {
  (): number;
  int(min: number, max: number): number;
  range(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
  chance(probability: number): boolean;
  shuffle<T>(items: readonly T[]): T[];
};

export function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function splitmix32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 16), 0x21f0aaad);
    t = Math.imul(t ^ (t >>> 15), 0x735a2d97);
    return (t ^ (t >>> 15)) >>> 0;
  };
}

export function createRng(seed: string | number): Rng {
  const base = typeof seed === "number" ? seed >>> 0 : hashSeed(seed);
  const expand = splitmix32(base);

  let a = expand();
  let b = expand();
  let c = expand();
  let d = expand();
  if ((a | b | c | d) === 0) a = 1;

  const next = () => {
    const t = (b << 9) >>> 0;
    let r = Math.imul(b, 5);
    r = Math.imul(((r << 7) | (r >>> 25)) >>> 0, 9) >>> 0;

    c ^= a;
    d ^= b;
    b ^= c;
    a ^= d;
    c ^= t;
    d = ((d << 11) | (d >>> 21)) >>> 0;

    return r / 4294967296;
  };

  const rng = next as Rng;
  rng.int = (min, max) => Math.floor(next() * (max - min + 1)) + min;
  rng.range = (min, max) => min + next() * (max - min);
  rng.pick = (items) => items[Math.floor(next() * items.length)];
  rng.chance = (probability) => next() < probability;
  rng.shuffle = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  return rng;
}
