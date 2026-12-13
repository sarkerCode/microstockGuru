import { describe, expect, it } from "vitest";

import {
  buildKeywordPrompt,
  parseKeywordResponse,
} from "@/engine/metadata/prompt";

describe("metadata prompt", () => {
  it("includes the design context and cap", () => {
    const prompt = buildKeywordPrompt(
      {
        title: "Citrus tiles",
        description: "Fresh citrus",
        keywords: ["citrus", "pattern"],
      },
      12,
    );

    expect(prompt).toContain("up to 12");
    expect(prompt).toContain("Title: Citrus tiles");
    expect(prompt).toContain("Description: Fresh citrus");
    expect(prompt).toContain("Existing keywords: citrus, pattern");
    expect(prompt).toContain("comma-separated");
  });

  it("parses, cleans, dedupes and caps a reply", () => {
    const keywords = parseKeywordResponse(
      "1. Citrus, PATTERN\n2. citrus; leaves\n- botanical",
      3,
    );
    expect(keywords).toEqual(["citrus", "pattern", "leaves"]);
  });

  it("drops empty and oversized tokens", () => {
    const keywords = parseKeywordResponse(
      `,, ${"x".repeat(41)}, ok`,
      10,
    );
    expect(keywords).toEqual(["ok"]);
  });
});
