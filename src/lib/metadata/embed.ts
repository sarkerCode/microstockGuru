import { pngChunk, readU32 } from "@/lib/export/png-chunks";

export type EmbeddableMetadata = {
  title?: string;
  description?: string;
  keywords?: string[];
  category?: string;
};

export type SidecarEntry = EmbeddableMetadata & { filename: string };

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const JPEG_XMP_HEADER = "http://ns.adobe.com/xap/1.0/\0";
const encoder = new TextEncoder();

function latin1(text: string): Uint8Array {
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    bytes[index] = code <= 0xff ? code : 0x3f;
  }
  return bytes;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function pngTextChunk(keyword: string, text: string): Uint8Array {
  const key = latin1(keyword);
  const value = latin1(text);
  const data = new Uint8Array(key.length + 1 + value.length);
  data.set(key, 0);
  data[key.length] = 0;
  data.set(value, key.length + 1);
  return pngChunk("tEXt", data);
}

function metadataPairs(metadata: EmbeddableMetadata): [string, string | undefined][] {
  return [
    ["Title", metadata.title],
    ["Description", metadata.description],
    ["Keywords", metadata.keywords?.join(", ")],
    ["Category", metadata.category],
  ];
}

function hasMetadata(metadata: EmbeddableMetadata): boolean {
  return metadataPairs(metadata).some(([, value]) => Boolean(value));
}

/** Insert tEXt chunks (Title, Description, Keywords, Category) before IEND. */
export function embedPngMetadata(
  png: Uint8Array,
  metadata: EmbeddableMetadata,
): Uint8Array {
  for (let index = 0; index < PNG_SIGNATURE.length; index++) {
    if (png[index] !== PNG_SIGNATURE[index]) throw new Error("Not a PNG");
  }
  if (!hasMetadata(metadata)) return png;

  const chunks = metadataPairs(metadata)
    .filter(([, value]) => Boolean(value))
    .map(([keyword, value]) => pngTextChunk(keyword, value ?? ""));

  let offset = PNG_SIGNATURE.length;
  while (offset + 8 <= png.length) {
    const length = readU32(png, offset);
    const type = String.fromCharCode(
      png[offset + 4],
      png[offset + 5],
      png[offset + 6],
      png[offset + 7],
    );
    if (type === "IEND") {
      return concat([
        png.subarray(0, offset),
        ...chunks,
        png.subarray(offset),
      ]);
    }
    offset += 12 + length;
  }

  throw new Error("PNG has no IEND");
}

function xmlEscape(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function xmpPacket(metadata: EmbeddableMetadata): string {
  const fields: string[] = [];
  if (metadata.title) {
    fields.push(
      `<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(
        metadata.title,
      )}</rdf:li></rdf:Alt></dc:title>`,
    );
  }
  if (metadata.description) {
    fields.push(
      `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(
        metadata.description,
      )}</rdf:li></rdf:Alt></dc:description>`,
    );
  }
  if (metadata.keywords && metadata.keywords.length > 0) {
    fields.push(
      `<dc:subject><rdf:Bag>${metadata.keywords
        .map((keyword) => `<rdf:li>${xmlEscape(keyword)}</rdf:li>`)
        .join("")}</rdf:Bag></dc:subject>`,
    );
  }
  if (metadata.category) {
    fields.push(
      `<photoshop:Category>${xmlEscape(metadata.category)}</photoshop:Category>`,
    );
  }

  return (
    `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>` +
    `<x:xmpmeta xmlns:x="adobe:ns:meta/">` +
    `<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">` +
    `<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/">` +
    fields.join("") +
    `</rdf:Description></rdf:RDF></x:xmpmeta>` +
    `<?xpacket end="w"?>`
  );
}

/** Insert an XMP APP1 segment (after APP0 when present). */
export function embedJpegMetadata(
  jpeg: Uint8Array,
  metadata: EmbeddableMetadata,
): Uint8Array {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error("Not a JPEG");
  if (!hasMetadata(metadata)) return jpeg;

  const payload = concat([
    encoder.encode(JPEG_XMP_HEADER),
    encoder.encode(xmpPacket(metadata)),
  ]);
  if (payload.length + 2 > 0xffff) {
    throw new Error("Metadata is too large for a JPEG segment");
  }

  const header = new Uint8Array([
    0xff,
    0xe1,
    ((payload.length + 2) >> 8) & 0xff,
    (payload.length + 2) & 0xff,
  ]);
  const insertAt =
    jpeg[2] === 0xff && jpeg[3] === 0xe0
      ? 4 + ((jpeg[4] << 8) | jpeg[5])
      : 2;

  return concat([
    jpeg.subarray(0, insertAt),
    header,
    payload,
    jpeg.subarray(insertAt),
  ]);
}

export function toMetadataJson(entries: SidecarEntry[]): string {
  return JSON.stringify(
    entries.map((entry) => ({
      filename: entry.filename,
      title: entry.title ?? "",
      description: entry.description ?? "",
      keywords: entry.keywords ?? [],
      category: entry.category ?? "",
    })),
    null,
    2,
  );
}
