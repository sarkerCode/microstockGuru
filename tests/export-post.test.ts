import { describe, expect, it } from "vitest";

import { createGrainField } from "@/lib/export/post";

describe("grain field", () => {
  it("is deterministic", () => {
    const a = createGrainField(320, 240, "seed", 40);
    const b = createGrainField(320, 240, "seed", 40);
    expect(a.values).toEqual(b.values);
  });

  it("changes with the seed", () => {
    const a = createGrainField(320, 240, "seed", 40);
    const b = createGrainField(320, 240, "other", 40);
    expect(a.values).not.toEqual(b.values);
  });

  it("stays inside the amplitude and has the expected size", () => {
    const field = createGrainField(320, 240, "seed", 40);
    expect(field.values).toHaveLength(field.width * field.height);

    const max = field.values.reduce(
      (peak, value) => Math.max(peak, Math.abs(value)),
      0,
    );
    expect(max).toBeLessThanOrEqual(20);
  });
});
