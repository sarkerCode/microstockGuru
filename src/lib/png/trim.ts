export type Box = { x: number; y: number; w: number; h: number };

export function alphaBounds(
  image: { data: Uint8ClampedArray; width: number; height: number },
  threshold = 3,
): Box | null {
  const { data, width, height } = image;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] < threshold) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }

  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

export function padBox(box: Box, paddingPct: number, square = false): Box {
  const pad = Math.round(Math.max(box.w, box.h) * (paddingPct / 100));
  let x = box.x - pad;
  let y = box.y - pad;
  let w = box.w + pad * 2;
  let h = box.h + pad * 2;

  if (square) {
    const side = Math.max(w, h);
    x -= Math.floor((side - w) / 2);
    y -= Math.floor((side - h) / 2);
    w = side;
    h = side;
  }

  return { x, y, w, h };
}
