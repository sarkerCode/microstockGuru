import { describe, expect, it } from "vitest";

import { pngChunk } from "@/lib/export/png-chunks";
import {
  embedJpegMetadata,
  embedPngMetadata,
  toMetadataJson,
} from "@/lib/metadata/embed";
import { readImageMetadata } from "@/lib/metadata/read";

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function minimalPng(): Uint8Array {
  const ihdr = pngChunk(
    "IHDR",
    new Uint8Array([0, 0, 0, 10, 0, 0, 0, 10, 8, 6, 0, 0, 0]),
  );
  const iend = pngChunk("IEND", new Uint8Array(0));
  return new Uint8Array([...PNG_SIGNATURE, ...ihdr, ...iend]);
}

const METADATA = {
  title: "Citrus tiles",
  description: "Fresh hand-drawn citrus",
  keywords: ["citrus", "pattern"],
  category: "Patterns",
};

describe("embed metadata", () => {
  it("roundtrips PNG text chunks", () => {
    const embedded = embedPngMetadata(minimalPng(), METADATA);
    expect(readImageMetadata(embedded)).toEqual({
      width: 10,
      height: 10,
      ...METADATA,
    });
  });

  it("roundtrips JPEG XMP with escaping", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    const embedded = embedJpegMetadata(jpeg, {
      title: "A & B < C",
      description: 'Quote " here',
      keywords: ["x&y"],
      category: "Patterns",
    });

    expect(readImageMetadata(embedded)).toEqual({
      title: "A & B < C",
      description: 'Quote " here',
      keywords: ["x&y"],
      category: "Patterns",
    });
  });

  it("keeps APP0 first in a JPEG", () => {
    const app0 = [
      0xff, 0xe0, 0x00, 0x10,
      ...new Array<number>(14).fill(0),
    ];
    const jpeg = new Uint8Array([0xff, 0xd8, ...app0, 0xff, 0xd9]);
    const embedded = embedJpegMetadata(jpeg, METADATA);

    expect([...embedded.subarray(2, 4)]).toEqual([0xff, 0xe0]);
    expect(readImageMetadata(embedded).title).toBe(METADATA.title);
  });

  it("returns the input when there is nothing to embed", () => {
    const png = minimalPng();
    expect(embedPngMetadata(png, {})).toBe(png);
  });

  it("rejects the wrong format", () => {
    expect(() => embedPngMetadata(new Uint8Array([1, 2, 3]), METADATA)).toThrow(
      "Not a PNG",
    );
    expect(() => embedJpegMetadata(new Uint8Array([1, 2, 3]), METADATA)).toThrow(
      "Not a JPEG",
    );
  });

  it("writes a JSON sidecar", () => {
    const json = toMetadataJson([
      { filename: "a.png", ...METADATA },
      { filename: "b.png", title: "Only a title" },
    ]);
    expect(JSON.parse(json)).toEqual([
      {
        filename: "a.png",
        title: METADATA.title,
        description: METADATA.description,
        keywords: METADATA.keywords,
        category: METADATA.category,
      },
      {
        filename: "b.png",
        title: "Only a title",
        description: "",
        keywords: [],
        category: "",
      },
    ]);
  });
});
