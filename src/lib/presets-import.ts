import { z } from "zod";

import { recipeSchema } from "@/recipe/schema";

const presetInput = z.object({
  name: z.string().trim().min(1, "name is required").max(80),
  category: z.string().trim().min(1).max(40).default("General"),
  studio: z.string().trim().min(1).max(40).default("pattern"),
  recipe: recipeSchema,
});

export type PresetImport = z.output<typeof presetInput>;

/**
 * Accept one preset object or an array of them. Invalid entries are reported
 * and skipped; nothing is written by this function.
 */
export function parsePresetImport(json: string): {
  presets: PresetImport[];
  errors: string[];
} {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { presets: [], errors: ["Invalid JSON"] };
  }

  const list = Array.isArray(value) ? value : [value];
  if (list.length === 0) return { presets: [], errors: ["No presets found"] };
  if (list.length > 100) {
    return { presets: [], errors: ["Import at most 100 presets at once"] };
  }

  const presets: PresetImport[] = [];
  const errors: string[] = [];
  list.forEach((item, index) => {
    const parsed = presetInput.safeParse(item);
    if (parsed.success) {
      presets.push(parsed.data);
    } else {
      errors.push(
        `#${index + 1}: ${parsed.error.issues[0]?.message ?? "invalid preset"}`,
      );
    }
  });

  return { presets, errors };
}
