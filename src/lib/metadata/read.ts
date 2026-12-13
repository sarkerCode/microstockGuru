export type FileMetadata = {
  title?: string;
  description?: string;
  keywords?: string[];
  category?: string;
  width?: number;
  height?: number;
};

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const latin1 = new TextDecoder("latin1");
const utf8 = new TextDecoder("utf-8");
const utf16le = new TextDecoder("utf-16le");
const utf16be = new TextDecoder("utf-16be");

function startsWith(bytes: Uint8Array, prefix: number[]): boolean {
  return prefix.every((value, index) => bytes[index] === value);
}

/**
 * Read title, description, keywords, category and dimensions from a PNG or
 * JPEG file entirely in memory. The bytes never leave the browser.
 */
export function readImageMetadata(bytes: Uint8Array): FileMetadata {
  try {
    if (startsWith(bytes, PNG_SIGNATURE)) return readPng(bytes);
    if (bytes.length > 2 && bytes[0] === 0xff && bytes[1] === 0xd8) {
      return readJpeg(bytes);
    }
    return {};
  } catch {
    return {};
  }
}

function dataView(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  let text = "";
  for (let index = start; index < start + length && index < bytes.length; index++) {
    text += String.fromCharCode(bytes[index]);
  }
  return text;
}

function splitNull(bytes: Uint8Array): [string, Uint8Array] {
  const index = bytes.indexOf(0);
  if (index < 0) return [latin1.decode(bytes), new Uint8Array(0)];
  return [latin1.decode(bytes.subarray(0, index)), bytes.subarray(index + 1)];
}

function decodeXml(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&amp;/g, "&")
    .trim();
}

function splitKeywords(text: string): string[] {
  return text
    .split(/[,;]/)
    .map((keyword) => keyword.trim())
    .filter(Boolean);
}

function applyText(result: FileMetadata, keyword: string, text: string) {
  const value = text.trim();
  if (!value) return;
  switch (keyword.toLowerCase()) {
    case "title":
      result.title ??= value;
      break;
    case "description":
    case "comment":
      result.description ??= value;
      break;
    case "keywords":
      result.keywords ??= splitKeywords(value);
      break;
    case "category":
      result.category ??= value;
      break;
    default:
      break;
  }
}

function readPng(bytes: Uint8Array): FileMetadata {
  const view = dataView(bytes);
  const result: FileMetadata = {};
  let offset = PNG_SIGNATURE.length;

  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = ascii(bytes, offset + 4, 4);
    const start = offset + 8;
    const end = start + length;
    if (end + 4 > bytes.length) break;

    if (type === "IHDR" && length >= 8) {
      result.width = view.getUint32(start);
      result.height = view.getUint32(start + 4);
    } else if (type === "tEXt") {
      const [keyword, text] = splitNull(bytes.subarray(start, end));
      applyText(result, keyword, latin1.decode(text));
    } else if (type === "iTXt") {
      let rest = bytes.subarray(start, end);
      const [keyword, afterKeyword] = splitNull(rest);
      rest = afterKeyword;
      if (rest.length > 2) {
        const compressed = rest[0] === 1;
        rest = rest.subarray(2);
        const [, afterLanguage] = splitNull(rest);
        const [, afterTranslated] = splitNull(afterLanguage);
        if (!compressed) applyText(result, keyword, utf8.decode(afterTranslated));
      }
    } else if (type === "IEND") {
      break;
    }

    offset = end + 4;
  }

  return result;
}

const SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

const EXIF_HEADER = "Exif\0\0";
const XMP_HEADER = "http://ns.adobe.com/xap/1.0/\0";

function readJpeg(bytes: Uint8Array): FileMetadata {
  const view = dataView(bytes);
  const result: FileMetadata = {};
  let offset = 2;

  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (
      marker === 0xd8 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      offset += 2;
      continue;
    }

    const length = view.getUint16(offset + 2);
    const start = offset + 4;
    const end = offset + 2 + length;
    if (length < 2 || end > bytes.length) break;

    if (marker === 0xe1) {
      const header = ascii(bytes, start, 6);
      if (header === EXIF_HEADER) {
        readExif(bytes.subarray(start + 6, end), result);
      } else {
        const xmpStart = start + XMP_HEADER.length;
        if (
          end > xmpStart &&
          ascii(bytes, start, XMP_HEADER.length) === XMP_HEADER
        ) {
          readXmp(utf8.decode(bytes.subarray(xmpStart, end)), result);
        }
      }
    } else if (marker === 0xfe) {
      const comment = latin1.decode(bytes.subarray(start, end)).trim();
      if (comment) result.description ??= comment;
    } else if (SOF_MARKERS.has(marker) && end - start >= 5) {
      result.height ??= view.getUint16(start + 1);
      result.width ??= view.getUint16(start + 3);
    } else if (marker === 0xda) {
      break;
    }

    offset = end;
  }

  return result;
}

const TYPE_SIZES: Record<number, number> = {
  1: 1,
  2: 1,
  3: 2,
  4: 4,
  5: 8,
  7: 1,
  9: 4,
  10: 8,
};

function readExif(tiff: Uint8Array, result: FileMetadata) {
  if (tiff.length < 8) return;
  const view = dataView(tiff);
  const little = tiff[0] === 0x49 && tiff[1] === 0x49;
  const big = tiff[0] === 0x4d && tiff[1] === 0x4d;
  if (!little && !big) return;
  const u16 = (offset: number) => view.getUint16(offset, little);
  const u32 = (offset: number) => view.getUint32(offset, little);
  if (u16(2) !== 42) return;

  const ifdOffset = u32(4);
  if (ifdOffset + 2 > tiff.length) return;
  const count = u16(ifdOffset);

  for (let index = 0; index < count; index++) {
    const entry = ifdOffset + 2 + index * 12;
    if (entry + 12 > tiff.length) break;
    const tag = u16(entry);
    const type = u16(entry + 2);
    const items = u32(entry + 4);
    const size = (TYPE_SIZES[type] ?? 0) * items;
    if (size === 0) continue;
    const start = size > 4 ? u32(entry + 8) : entry + 8;
    if (start + size > tiff.length) continue;

    if (tag === 0x010e && type === 2) {
      result.description ??= latin1
        .decode(tiff.subarray(start, start + size))
        .replace(/\0+$/, "")
        .trim();
    } else if (tag === 0x9c9b) {
      const title = utf16(tiff.subarray(start, start + size), little);
      if (title) result.title ??= title;
    } else if (tag === 0x9c9e) {
      const keywords = utf16(tiff.subarray(start, start + size), little);
      if (keywords) result.keywords ??= splitKeywords(keywords);
    }
  }
}

function utf16(bytes: Uint8Array, little: boolean): string {
  const even = bytes.subarray(0, bytes.length - (bytes.length % 2));
  const text = (little ? utf16le : utf16be).decode(even);
  return text.replace(/\0+$/, "").trim();
}

function readXmp(xml: string, result: FileMetadata) {
  if (!result.title) {
    const title = xml.match(/<dc:title>[\s\S]*?<rdf:li[^>]*>([\s\S]*?)<\/rdf:li>/);
    if (title) result.title = decodeXml(title[1]);
  }
  if (!result.description) {
    const description = xml.match(
      /<dc:description>[\s\S]*?<rdf:li[^>]*>([\s\S]*?)<\/rdf:li>/,
    );
    if (description) result.description = decodeXml(description[1]);
  }
  if (!result.keywords) {
    const subject = xml.match(/<dc:subject>([\s\S]*?)<\/dc:subject>/);
    if (subject) {
      const keywords = [...subject[1].matchAll(/<rdf:li[^>]*>([\s\S]*?)<\/rdf:li>/g)]
        .map((match) => decodeXml(match[1]))
        .filter(Boolean);
      if (keywords.length > 0) result.keywords = keywords;
    }
  }
  if (!result.category) {
    const category = xml.match(/<photoshop:Category>([\s\S]*?)<\/photoshop:Category>/);
    if (category) result.category = decodeXml(category[1]);
  }
}
