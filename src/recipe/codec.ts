import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";

import { recipeSchema, type Recipe } from "./schema";

export const MAX_ENCODED = 16_000;
export const MAX_DECODED = 64_000;

const toBase64Url = (bytes: Uint8Array) => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};

const fromBase64Url = (value: string) => {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

export function encodeRecipe(recipe: Recipe): string {
  const json = JSON.stringify(recipeSchema.parse(recipe));
  if (json.length > MAX_DECODED) throw new Error("Recipe is too large");

  return toBase64Url(deflateSync(strToU8(json), { level: 9 }));
}

export function decodeRecipe(value: string): Recipe {
  if (value.length > MAX_ENCODED) throw new Error("Recipe code is too large");

  const json = strFromU8(inflateSync(fromBase64Url(value)));
  if (json.length > MAX_DECODED) throw new Error("Recipe is too large");

  return recipeSchema.parse(JSON.parse(json));
}
