import { describe, expect, it } from "vitest";

import {
  findLegalDocument,
  LEGAL_DOCUMENTS,
  renderLegalText,
} from "@/features/legal/documents";

describe("legal documents", () => {
  it("ships the four required documents", () => {
    expect(LEGAL_DOCUMENTS.map((document) => document.slug)).toEqual([
      "terms",
      "privacy",
      "content-license",
      "dmca",
    ]);
    for (const document of LEGAL_DOCUMENTS) {
      expect(document.title).not.toBe("");
      expect(document.sections.length).toBeGreaterThanOrEqual(3);
      for (const section of document.sections) {
        expect(section.heading).not.toBe("");
        expect(section.paragraphs.every((text) => text.length > 20)).toBe(true);
      }
    }
  });

  it("resolves the contact token with an email or a fallback", () => {
    expect(renderLegalText("Write to {{contact}}.", "legal@example.com")).toBe(
      "Write to legal@example.com.",
    );
    const fallback = renderLegalText("Write to {{contact}}.", undefined);
    expect(fallback).not.toContain("{{contact}}");
    expect(fallback).toContain("contact address");
    expect(renderLegalText("No token here.", "x@example.com")).toBe(
      "No token here.",
    );
  });

  it("finds documents by slug", () => {
    expect(findLegalDocument("dmca")?.title).toMatch(/DMCA/i);
    expect(findLegalDocument("nope")).toBeUndefined();
  });
});
