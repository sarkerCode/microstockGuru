const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = CRC_TABLE[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const readU32 = (bytes: Uint8Array, offset: number) =>
  ((bytes[offset] << 24) |
    (bytes[offset + 1] << 16) |
    (bytes[offset + 2] << 8) |
    bytes[offset + 3]) >>>
  0;

function writeU32(bytes: Uint8Array, offset: number, value: number) {
  bytes[offset] = (value >>> 24) & 255;
  bytes[offset + 1] = (value >>> 16) & 255;
  bytes[offset + 2] = (value >>> 8) & 255;
  bytes[offset + 3] = value & 255;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const chunk = new Uint8Array(12 + data.length);

  writeU32(chunk, 0, data.length);
  chunk.set(typeBytes, 4);
  chunk.set(data, 8);
  writeU32(chunk, 8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));

  return chunk;
}

/** Replace or insert a pHYs chunk so the PNG reports the given DPI. */
export function setPngDpi(png: Uint8Array, dpi = 300): Uint8Array {
  for (let i = 0; i < 8; i++) {
    if (png[i] !== PNG_SIGNATURE[i]) throw new Error("Not a PNG");
  }

  const pixelsPerMeter = Math.round(dpi / 0.0254);
  const data = new Uint8Array(9);
  writeU32(data, 0, pixelsPerMeter);
  writeU32(data, 4, pixelsPerMeter);
  data[8] = 1;

  const phys = pngChunk("pHYs", data);
  const chunks: Uint8Array[] = [];
  let offset = 8;
  let inserted = false;

  while (offset < png.length) {
    const length = readU32(png, offset);
    const type = String.fromCharCode(...png.subarray(offset + 4, offset + 8));
    const total = 12 + length;

    if (type !== "pHYs") chunks.push(png.subarray(offset, offset + total));
    if (type === "IHDR" && !inserted) {
      chunks.push(phys);
      inserted = true;
    }

    offset += total;
  }

  if (!inserted) throw new Error("PNG has no IHDR");

  const output = new Uint8Array(
    8 + chunks.reduce((sum, chunk) => sum + chunk.length, 0),
  );
  output.set(PNG_SIGNATURE, 0);

  let cursor = 8;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }

  return output;
}

const JFIF_ID = [0x4a, 0x46, 0x49, 0x46, 0x00];

/** Rewrite the JFIF density (insert APP0 if missing) so the JPEG reports the given DPI. */
export function setJpegDpi(jpeg: Uint8Array, dpi = 300): Uint8Array {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error("Not a JPEG");

  const hasJfif =
    jpeg[2] === 0xff &&
    jpeg[3] === 0xe0 &&
    JFIF_ID.every((byte, index) => jpeg[6 + index] === byte);

  if (hasJfif) {
    const copy = jpeg.slice();
    copy[13] = 1;
    copy[14] = (dpi >>> 8) & 255;
    copy[15] = dpi & 255;
    copy[16] = (dpi >>> 8) & 255;
    copy[17] = dpi & 255;
    return copy;
  }

  const app0 = new Uint8Array([
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01,
    (dpi >>> 8) & 255, dpi & 255, (dpi >>> 8) & 255, dpi & 255, 0x00, 0x00,
  ]);

  const output = new Uint8Array(jpeg.length + app0.length);
  output.set(jpeg.subarray(0, 2), 0);
  output.set(app0, 2);
  output.set(jpeg.subarray(2), 2 + app0.length);
  return output;
}
