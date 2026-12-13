export type SizePlanInput = {
  width: number;
  height: number;
  longSide: number;
  minMP?: number;
  maxSide?: number;
};

export type SizePlan = {
  width: number;
  height: number;
  megapixels: number;
  scale: number;
  capped: boolean;
};

export function planSize({
  width,
  height,
  longSide,
  minMP = 4.2,
  maxSide = 14000,
}: SizePlanInput): SizePlan {
  if (width <= 0 || height <= 0) {
    throw new Error("Dimensions must be positive");
  }
  if (longSide <= 0) throw new Error("Long side must be positive");

  let scale = longSide / Math.max(width, height);

  if ((width * height * scale * scale) / 1e6 < minMP) {
    scale = Math.sqrt((minMP * 1e6) / (width * height));
  }

  const cap = Math.min(1, maxSide / (Math.max(width, height) * scale));
  scale *= cap;

  const plannedWidth = Math.min(maxSide, Math.ceil(width * scale));
  const plannedHeight = Math.min(maxSide, Math.ceil(height * scale));

  return {
    width: plannedWidth,
    height: plannedHeight,
    megapixels: (plannedWidth * plannedHeight) / 1e6,
    scale,
    capped: cap < 1,
  };
}
