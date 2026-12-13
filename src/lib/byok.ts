export type ByokProviderId = "gemini" | "openrouter" | "openai" | "claude";

export type ByokProvider = {
  id: ByokProviderId;
  label: string;
  model: string;
  keyHint: string;
};

/** Model names change often; recheck them when a provider retires one. */
export const BYOK_PROVIDERS: ByokProvider[] = [
  {
    id: "gemini",
    label: "Google Gemini",
    model: "gemini-2.0-flash",
    keyHint: "AIza...",
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    model: "openrouter/auto",
    keyHint: "sk-or-...",
  },
  {
    id: "openai",
    label: "OpenAI",
    model: "gpt-4o-mini",
    keyHint: "sk-...",
  },
  {
    id: "claude",
    label: "Anthropic Claude",
    model: "claude-3-5-haiku-latest",
    keyHint: "sk-ant-...",
  },
];

export type KeyStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const STORAGE_PREFIX = "microstockguru:byok:";

/**
 * BYOK keys live in sessionStorage only: they disappear when the tab closes
 * and are never written to localStorage, a database or logs.
 */
function defaultStorage(): KeyStorage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function loadByokKey(
  provider: ByokProviderId,
  storage: KeyStorage | null = defaultStorage(),
): string {
  try {
    return storage?.getItem(STORAGE_PREFIX + provider) ?? "";
  } catch {
    return "";
  }
}

export function saveByokKey(
  provider: ByokProviderId,
  key: string,
  storage: KeyStorage | null = defaultStorage(),
): void {
  try {
    if (key) storage?.setItem(STORAGE_PREFIX + provider, key);
    else storage?.removeItem(STORAGE_PREFIX + provider);
  } catch {
    // Private-mode storage can throw; the key then lives in memory only.
  }
}

export function clearByokKey(
  provider: ByokProviderId,
  storage: KeyStorage | null = defaultStorage(),
): void {
  saveByokKey(provider, "", storage);
}

export class ByokError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ByokError";
  }
}

type RequestPlan = {
  url: string;
  init: RequestInit;
};

function providerById(id: ByokProviderId): ByokProvider {
  const provider = BYOK_PROVIDERS.find((item) => item.id === id);
  if (!provider) throw new ByokError(`Unknown provider: ${id}`);
  return provider;
}

function planRequest(
  provider: ByokProvider,
  key: string,
  prompt: string,
): RequestPlan {
  switch (provider.id) {
    case "gemini":
      return {
        url: `https://generativelanguage.googleapis.com/v1beta/models/${provider.model}:generateContent`,
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        },
      };
    case "claude":
      return {
        url: "https://api.anthropic.com/v1/messages",
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            // Required for direct browser -> Anthropic calls without a proxy.
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({
            model: provider.model,
            max_tokens: 512,
            messages: [{ role: "user", content: prompt }],
          }),
        },
      };
    default: {
      const url =
        provider.id === "openrouter"
          ? "https://openrouter.ai/api/v1/chat/completions"
          : "https://api.openai.com/v1/chat/completions";
      return {
        url,
        init: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${key}`,
          },
          body: JSON.stringify({
            model: provider.model,
            messages: [{ role: "user", content: prompt }],
          }),
        },
      };
    }
  }
}

function stringAt(value: unknown, path: (string | number)[]): string | null {
  let current: unknown = value;
  for (const step of path) {
    if (current === null || typeof current !== "object") return null;
    current = (current as Record<string | number, unknown>)[step];
  }
  return typeof current === "string" ? current : null;
}

function extractText(id: ByokProviderId, payload: unknown): string | null {
  switch (id) {
    case "gemini":
      return stringAt(payload, ["candidates", 0, "content", "parts", 0, "text"]);
    case "claude":
      return stringAt(payload, ["content", 0, "text"]);
    default:
      return stringAt(payload, ["choices", 0, "message", "content"]);
  }
}

type AskOptions = {
  key?: string;
  storage?: KeyStorage | null;
  fetchImpl?: typeof fetch;
};

/** Send one prompt straight to the provider. Never logs or stores the key. */
export async function askByok(
  providerId: ByokProviderId,
  prompt: string,
  options: AskOptions = {},
): Promise<string> {
  const provider = providerById(providerId);
  const key =
    options.key ?? loadByokKey(providerId, options.storage ?? defaultStorage());
  if (!key) throw new ByokError("Add your API key first; it stays in this tab only");

  const fetchImpl = options.fetchImpl ?? fetch;
  const plan = planRequest(provider, key, prompt);
  const response = await fetchImpl(plan.url, plan.init);
  if (!response.ok) {
    throw new ByokError(`${provider.label} rejected the request (HTTP ${response.status})`);
  }

  const text = extractText(providerId, await response.json());
  if (!text || !text.trim()) {
    throw new ByokError(`${provider.label} returned an empty response`);
  }
  return text;
}
