export type MetadataPromptInput = {
  title: string;
  description: string;
  keywords: string[];
};

/** Ask for marketplace keywords only; the model never sees a recipe or file. */
export function buildKeywordPrompt(
  input: MetadataPromptInput,
  maxKeywords: number,
): string {
  return [
    "You are a stock-marketplace metadata assistant for seamless pattern illustrations.",
    `Suggest up to ${maxKeywords} short English keywords for this design.`,
    "Return only a comma-separated list: lowercase, no numbering, no explanations.",
    `Title: ${input.title}`,
    `Description: ${input.description}`,
    `Existing keywords: ${input.keywords.join(", ")}`,
  ].join("\n");
}

/** Parse a model reply into clean, unique keywords. */
export function parseKeywordResponse(
  text: string,
  maxKeywords: number,
): string[] {
  const keywords = text
    .toLowerCase()
    .split(/[,\n;]+/)
    .map((keyword) => keyword.replace(/^[\s\d.\-*#)]+/, "").trim())
    .filter((keyword) => keyword.length > 0 && keyword.length <= 40);

  return Array.from(new Set(keywords)).slice(0, maxKeywords);
}
