export type ExportFormat = "png" | "jpg" | "svg";

export type MarketplaceProfile = {
  id: string;
  label: string;
  formats: ExportFormat[];
  minMP: number;
  maxMP: number;
  maxMB: number;
  maxKeywords: number;
  maxTitleChars: number;
  sourceUrl: string;
  lastVerified: string;
};

/**
 * Limits are configuration, not truth. Recheck them against the official
 * marketplace docs before each release; each profile records its source.
 */
export const MARKETPLACE_PROFILES: Record<string, MarketplaceProfile> = {
  adobe: {
    id: "adobe",
    label: "Adobe Stock",
    formats: ["jpg", "png", "svg"],
    minMP: 4,
    maxMP: 100,
    maxMB: 45,
    maxKeywords: 49,
    maxTitleChars: 200,
    sourceUrl: "https://contributor.stock.adobe.com/en/help",
    lastVerified: "2026-12-13",
  },
  shutterstock: {
    id: "shutterstock",
    label: "Shutterstock",
    formats: ["jpg", "png", "svg"],
    minMP: 4,
    maxMP: 100,
    maxMB: 50,
    maxKeywords: 50,
    maxTitleChars: 200,
    sourceUrl: "https://submit.shutterstock.com/",
    lastVerified: "2026-12-13",
  },
  general: {
    id: "general",
    label: "General",
    formats: ["png", "jpg", "svg"],
    minMP: 4,
    maxMP: 100,
    maxMB: 50,
    maxKeywords: 49,
    maxTitleChars: 200,
    sourceUrl: "",
    lastVerified: "2026-12-13",
  },
};

export const DEFAULT_MARKETPLACE = "adobe";

export type ExportCheckInput = {
  width: number;
  height: number;
  bytes?: number;
  format: ExportFormat;
  keywordCount?: number;
  titleChars?: number;
};

export type ExportCheck = {
  ok: boolean;
  issues: string[];
  megapixels: number;
  megabytes?: number;
};

export function checkExport(
  profileId: string,
  input: ExportCheckInput,
): ExportCheck {
  const profile = MARKETPLACE_PROFILES[profileId];
  if (!profile) throw new Error(`Unknown marketplace: ${profileId}`);

  const issues: string[] = [];
  const megapixels = (input.width * input.height) / 1e6;
  const megabytes =
    input.bytes === undefined ? undefined : input.bytes / 1048576;

  if (!profile.formats.includes(input.format)) {
    issues.push(`${input.format.toUpperCase()} is not accepted`);
  }
  if (megapixels < profile.minMP) {
    issues.push(
      `Too small: ${megapixels.toFixed(1)} MP (min ${profile.minMP})`,
    );
  }
  if (megapixels > profile.maxMP) {
    issues.push(
      `Too large: ${megapixels.toFixed(1)} MP (max ${profile.maxMP})`,
    );
  }
  if (megabytes !== undefined && megabytes > profile.maxMB) {
    issues.push(
      `File too large: ${megabytes.toFixed(1)} MB (max ${profile.maxMB})`,
    );
  }
  if (
    input.keywordCount !== undefined &&
    input.keywordCount > profile.maxKeywords
  ) {
    issues.push(
      `Too many keywords: ${input.keywordCount} (max ${profile.maxKeywords})`,
    );
  }
  if (
    input.titleChars !== undefined &&
    input.titleChars > profile.maxTitleChars
  ) {
    issues.push(
      `Title too long: ${input.titleChars} (max ${profile.maxTitleChars})`,
    );
  }

  return { ok: issues.length === 0, issues, megapixels, megabytes };
}
