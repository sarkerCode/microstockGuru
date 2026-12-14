import { describe, expect, it } from "vitest";

import { thumbSvg } from "@/lib/design-preview";
import { DEFAULT_RECIPE } from "@/recipe/schema";

describe("design preview", () => {
  it("renders a recipe to self-contained SVG", () => {
    const svg = thumbSvg(DEFAULT_RECIPE);
    expect(svg).toContain("<svg");
    expect(svg).toContain("viewBox");
    // No external references: no <image>, no href, no scripts.
    expect(svg).not.toMatch(/<image|<script|href=/);
  });

  it("returns null for unreadable recipes", () => {
    expect(thumbSvg({ nope: true })).toBeNull();
    expect(thumbSvg(null)).toBeNull();
  });
});
