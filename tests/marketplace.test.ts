import { describe, expect, it } from "vitest";

import { checkExport, MARKETPLACE_PROFILES } from "@/config/marketplace";

describe("marketplace config", () => {
  it("documents a source and verification date for every profile", () => {
    for (const profile of Object.values(MARKETPLACE_PROFILES)) {
      expect(profile.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(profile.maxMP).toBeGreaterThan(profile.minMP);
    }
  });

  it("accepts a marketplace-sized JPEG", () => {
    const result = checkExport("adobe", {
      width: 4096,
      height: 4096,
      bytes: 10 * 1048576,
      format: "jpg",
      keywordCount: 40,
      titleChars: 120,
    });

    expect(result.ok).toBe(true);
    expect(result.megapixels).toBeCloseTo(16.78, 1);
  });

  it("rejects small, large and oversized files", () => {
    expect(
      checkExport("adobe", { width: 1000, height: 1000, format: "jpg" })
        .issues[0],
    ).toMatch(/Too small/);
    expect(
      checkExport("adobe", { width: 12000, height: 12000, format: "jpg" }).ok,
    ).toBe(false);
    expect(
      checkExport("adobe", {
        width: 4096,
        height: 4096,
        bytes: 50 * 1048576,
        format: "jpg",
      }).ok,
    ).toBe(false);
  });

  it("checks format, keywords and title", () => {
    expect(
      checkExport("adobe", { width: 4096, height: 4096, format: "svg" }).ok,
    ).toBe(true);
    expect(
      checkExport("adobe", {
        width: 4096,
        height: 4096,
        format: "jpg",
        keywordCount: 60,
      }).ok,
    ).toBe(false);
    expect(
      checkExport("adobe", {
        width: 4096,
        height: 4096,
        format: "jpg",
        titleChars: 250,
      }).ok,
    ).toBe(false);
  });

  it("throws on an unknown profile", () => {
    expect(() =>
      checkExport("nope", { width: 4096, height: 4096, format: "jpg" }),
    ).toThrow();
  });
});
