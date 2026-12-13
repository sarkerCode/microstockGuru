import { describe, expect, it } from "vitest";

import { readImageMetadata } from "@/lib/metadata/read";

const encoder = new TextEncoder();

const bytes = (text: string) => [...encoder.encode(text)];

function chunk(type: string, data: number[]): number[] {
  const length = data.length;
  return [
    (length >>> 24) & 0xff,
    (length >>> 16) & 0xff,
    (length >>> 8) & 0xff,
    length & 0xff,
    ...bytes(type),
    ...data,
    0,
    0,
    0,
    0,
  ];
}

function png(chunks: number[][]): Uint8Array {
  return new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ...chunks.flat(),
  ]);
}

function u32be(value: number): number[] {
  return [
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  ];
}

function u16be(value: number): number[] {
  return [(value >>> 8) & 0xff, value & 0xff];
}

function u32le(value: number): number[] {
  return [
    value & 0xff,
    (value >>> 8) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 24) & 0xff,
  ];
}

function u16le(value: number): number[] {
  return [value & 0xff, (value >>> 8) & 0xff];
}

function utf16le(text: string): number[] {
  const result: number[] = [];
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    result.push(code & 0xff, (code >>> 8) & 0xff);
  }
  return result;
}

function segment(marker: number, payload: number[]): number[] {
  const length = payload.length + 2;
  return [0xff, marker, (length >>> 8) & 0xff, length & 0xff, ...payload];
}

function exifPayload(): number[] {
  const description = [...bytes("Hills at sunset"), 0];
  const title = utf16le("Golden hour");
  const keywords = utf16le("sunset; hills");
  const dataStart = 8 + 2 + 3 * 12 + 4;

  const entry = (tag: number, type: number, count: number, offset: number) => [
    ...u16le(tag),
    ...u16le(type),
    ...u32le(count),
    ...u32le(offset),
  ];

  return [
    ...bytes("Exif"),
    0,
    0,
    0x49,
    0x49,
    ...u16le(42),
    ...u32le(8),
    ...u16le(3),
    ...entry(0x010e, 2, description.length, dataStart),
    ...entry(0x9c9b, 1, title.length, dataStart + description.length),
    ...entry(
      0x9c9e,
      1,
      keywords.length,
      dataStart + description.length + title.length,
    ),
    ...u32le(0),
    ...description,
    ...title,
    ...keywords,
  ];
}

const XMP = `<x:xmpmeta><rdf:RDF><rdf:Description>
<dc:title><rdf:Alt><rdf:li xml:lang="x-default">Citrus &amp; leaves</rdf:li></rdf:Alt></dc:title>
<dc:description><rdf:Alt><rdf:li xml:lang="x-default">A fresh pattern</rdf:li></rdf:Alt></dc:description>
<dc:subject><rdf:Bag><rdf:li>citrus</rdf:li><rdf:li>pattern</rdf:li></rdf:Bag></dc:subject>
<photoshop:Category>Patterns</photoshop:Category>
</rdf:Description></rdf:RDF></x:xmpmeta>`;

function jpeg(segments: number[][]): Uint8Array {
  return new Uint8Array([0xff, 0xd8, ...segments.flat(), 0xff, 0xda, 0, 2]);
}

const sof0 = segment(0xc0, [
  8,
  ...u16be(800),
  ...u16be(1200),
  3,
  1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1,
]);

describe("read image metadata locally", () => {
  it("reads PNG text chunks and dimensions", () => {
    const file = png([
      chunk("IHDR", [...u32be(1200), ...u32be(800), 8, 6, 0, 0, 0]),
      chunk("tEXt", [...bytes("Title"), 0, ...bytes("Citrus tiles")]),
      chunk("iTXt", [
        ...bytes("Description"),
        0,
        0,
        0,
        0,
        0,
        ...bytes("Hand-drawn citrus"),
      ]),
      chunk("IEND", []),
    ]);

    expect(readImageMetadata(file)).toEqual({
      width: 1200,
      height: 800,
      title: "Citrus tiles",
      description: "Hand-drawn citrus",
    });
  });

  it("reads JPEG EXIF fields and dimensions", () => {
    const file = jpeg([
      segment(0xe1, exifPayload()),
      sof0,
      segment(0xfe, bytes("Made locally")),
    ]);

    expect(readImageMetadata(file)).toEqual({
      width: 1200,
      height: 800,
      title: "Golden hour",
      description: "Hills at sunset",
      keywords: ["sunset", "hills"],
    });
  });

  it("reads JPEG XMP fields", () => {
    const file = jpeg([
      segment(0xe1, [...bytes("http://ns.adobe.com/xap/1.0/"), 0, ...bytes(XMP)]),
      sof0,
    ]);

    expect(readImageMetadata(file)).toEqual({
      width: 1200,
      height: 800,
      title: "Citrus & leaves",
      description: "A fresh pattern",
      keywords: ["citrus", "pattern"],
      category: "Patterns",
    });
  });

  it("returns nothing for unsupported or malformed files", () => {
    expect(readImageMetadata(new Uint8Array([1, 2, 3]))).toEqual({});
    expect(
      readImageMetadata(
        png([chunk("IHDR", [...u32be(10), ...u32be(10), 8, 6, 0, 0, 0])]).slice(
          0,
          20,
        ),
      ),
    ).toEqual({});
  });
});
