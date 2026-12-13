import { describe, expect, it } from "vitest";

import { setJpegDpi, setPngDpi } from "@/lib/export";

const decode = (base64: string) =>
  Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));

const PNG_1PX =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const u32 = (bytes: Uint8Array, offset: number) =>
  ((bytes[offset] << 24) |
    (bytes[offset + 1] << 16) |
    (bytes[offset + 2] << 8) |
    bytes[offset + 3]) >>>
  0;

function pngChunks(bytes: Uint8Array) {
  const chunks: string[] = [];
  let offset = 8;
  while (offset < bytes.length) {
    const length = u32(bytes, offset);
    chunks.push(String.fromCharCode(...bytes.subarray(offset + 4, offset + 8)));
    offset += 12 + length;
  }
  return chunks;
}

function pngPpm(bytes: Uint8Array) {
  let offset = 8;
  while (offset < bytes.length) {
    const length = u32(bytes, offset);
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (type === "pHYs") return u32(bytes, offset + 8);
    offset += 12 + length;
  }
  return null;
}

describe("dpi metadata", () => {
  it("adds exactly one pHYs chunk to a PNG", () => {
    const original = decode(PNG_1PX);
    const once = setPngDpi(original);
    const twice = setPngDpi(once);

    expect(pngChunks(once).filter((type) => type === "pHYs")).toHaveLength(1);
    expect(pngChunks(twice).filter((type) => type === "pHYs")).toHaveLength(1);
    expect(pngChunks(once)).toHaveLength(pngChunks(original).length + 1);
    expect(pngPpm(once)).toBe(Math.round(300 / 0.0254));
  });

  it("rewrites an existing JFIF density", () => {
    const jfif = Uint8Array.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
      0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
    ]);

    const patched = setJpegDpi(jfif, 300);
    expect(patched).toHaveLength(jfif.length);
    expect(patched[13]).toBe(1);
    expect((patched[14] << 8) | patched[15]).toBe(300);
    expect((patched[16] << 8) | patched[17]).toBe(300);
  });

  it("inserts an APP0 when the JPEG has none", () => {
    const bare = Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]);
    const inserted = setJpegDpi(bare, 300);

    expect(inserted).toHaveLength(bare.length + 18);
    expect(inserted[2]).toBe(0xff);
    expect(inserted[3]).toBe(0xe0);
    expect((inserted[14] << 8) | inserted[15]).toBe(300);
  });

  it("rejects non-image input", () => {
    expect(() => setPngDpi(new Uint8Array([1, 2, 3]))).toThrow();
    expect(() => setJpegDpi(new Uint8Array([1, 2, 3]))).toThrow();
  });
});
