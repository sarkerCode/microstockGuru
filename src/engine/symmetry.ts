import type { Mat2D } from "./scene";

export type SymmetryGroup = "p1" | "p2" | "pm" | "p4m" | "p6m";
export type Point = [number, number];

export const SYMMETRY_GROUPS: SymmetryGroup[] = [
  "p1",
  "p2",
  "pm",
  "p4m",
  "p6m",
];

const identity: Mat2D = [1, 0, 0, 1, 0, 0];

const multiply = (a: Mat2D, b: Mat2D): Mat2D => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];

const translate = (x: number, y: number): Mat2D => [1, 0, 0, 1, x, y];
const rotate = (radians: number): Mat2D => [
  Math.cos(radians),
  Math.sin(radians),
  -Math.sin(radians),
  Math.cos(radians),
  0,
  0,
];
const mirrorX = (): Mat2D => [-1, 0, 0, 1, 0, 0];
const mirrorY = (): Mat2D => [1, 0, 0, -1, 0, 0];

const aroundCenter = (
  matrix: Mat2D,
  width: number,
  height: number,
): Mat2D =>
  multiply(
    translate(width / 2, height / 2),
    multiply(matrix, translate(-width / 2, -height / 2)),
  );

export function symmetryTransforms(
  group: SymmetryGroup,
  width: number,
  height: number,
): Mat2D[] {
  const center = (matrix: Mat2D) => aroundCenter(matrix, width, height);

  switch (group) {
    case "p1":
      return [identity];
    case "p2":
      return [identity, center(rotate(Math.PI))];
    case "pm":
      return [identity, center(mirrorX())];
    case "p4m": {
      const rotations = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map(
        (angle) => center(rotate(angle)),
      );
      const mirrors = [
        center(mirrorX()),
        center(mirrorY()),
        center(multiply(rotate(Math.PI / 4), mirrorX())),
        center(multiply(rotate(-Math.PI / 4), mirrorX())),
      ];
      return [identity, ...rotations.slice(1), ...mirrors];
    }
    case "p6m": {
      const rotations = Array.from({ length: 6 }, (_, index) =>
        center(rotate((index * Math.PI) / 3)),
      );
      const mirrors = Array.from({ length: 6 }, (_, index) =>
        center(multiply(rotate((index * Math.PI) / 3), mirrorX())),
      );
      return [identity, ...rotations.slice(1), ...mirrors];
    }
  }
}

export const applyTransform = (matrix: Mat2D, [x, y]: Point): Point => [
  matrix[0] * x + matrix[2] * y + matrix[4],
  matrix[1] * x + matrix[3] * y + matrix[5],
];

export function wrappedPositions(
  x: number,
  y: number,
  width: number,
  height: number,
): Point[] {
  const points: Point[] = [];
  for (const dx of [-width, 0, width]) {
    for (const dy of [-height, 0, height]) {
      points.push([x + dx, y + dy]);
    }
  }
  return points;
}

export function tileRatioOk(
  group: SymmetryGroup,
  width: number,
  height: number,
  tolerance = 0.01,
): boolean {
  if (width <= 0 || height <= 0) return false;
  if (group === "p4m") {
    return Math.abs(width - height) / Math.max(width, height) <= tolerance;
  }
  if (group === "p6m") {
    const ratio = width / height;
    const root = Math.sqrt(3);
    return (
      Math.abs(ratio - root) <= tolerance * root ||
      Math.abs(ratio - 1 / root) <= tolerance
    );
  }
  return true;
}

export function fitTile(
  group: SymmetryGroup,
  width: number,
  height: number,
): { width: number; height: number } {
  if (group === "p4m") {
    const side = Math.max(1, Math.round((width + height) / 2));
    return { width: side, height: side };
  }
  if (group === "p6m") {
    const long = Math.max(1, Math.round(Math.max(width, height)));
    const short = Math.max(1, Math.round(long / Math.sqrt(3)));
    return width >= height
      ? { width: long, height: short }
      : { width: short, height: long };
  }
  return { width, height };
}
