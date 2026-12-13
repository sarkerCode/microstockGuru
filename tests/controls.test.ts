import { describe, expect, it } from "vitest";

import {
  coerce,
  controlKind,
  defaultValue,
  type ParamSpec,
} from "@/features/editor/controls";

const specs: ParamSpec[] = [
  { kind: "range", key: "count", label: "Count", min: 1, max: 10 },
  { kind: "color", key: "fill", label: "Fill" },
  {
    kind: "select",
    key: "motif",
    label: "Motif",
    options: [
      { value: "dots", label: "Dots" },
      { value: "blob", label: "Blob" },
    ],
  },
  { kind: "toggle", key: "visible", label: "Visible" },
  { kind: "seed", key: "seed", label: "Seed" },
];

describe("control registry", () => {
  it("resolves every field kind", () => {
    expect(specs.map(controlKind)).toEqual([
      "range",
      "color",
      "select",
      "toggle",
      "seed",
    ]);
  });

  it("provides defaults", () => {
    expect(specs.map(defaultValue)).toEqual([
      1,
      "#000000",
      "dots",
      false,
      "amber-otter-42",
    ]);
  });

  it("coerces and validates values", () => {
    expect(coerce(specs[0], 99)).toBe(10);
    expect(coerce(specs[0], -5)).toBe(1);
    expect(coerce(specs[1], "#C6F24E")).toBe("#C6F24E");
    expect(coerce(specs[2], "blob")).toBe("blob");
    expect(coerce(specs[3], 1)).toBe(true);

    expect(() => coerce(specs[0], "nope")).toThrow();
    expect(() => coerce(specs[1], "red")).toThrow();
    expect(() => coerce(specs[2], "star")).toThrow();
  });
});
