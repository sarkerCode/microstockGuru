import { describe, expect, it, vi } from "vitest";

import {
  askByok,
  ByokError,
  clearByokKey,
  loadByokKey,
  saveByokKey,
  type KeyStorage,
} from "@/lib/byok";

function fakeStorage(): KeyStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("BYOK keys", () => {
  it("roundtrips a key in session storage and clears it", () => {
    const storage = fakeStorage();
    expect(loadByokKey("openai", storage)).toBe("");
    saveByokKey("openai", "sk-test", storage);
    expect(loadByokKey("openai", storage)).toBe("sk-test");
    expect([...storage.map.keys()]).toEqual(["microstockguru:byok:openai"]);
    clearByokKey("openai", storage);
    expect(loadByokKey("openai", storage)).toBe("");
  });

  it("keeps providers separate", () => {
    const storage = fakeStorage();
    saveByokKey("gemini", "g-key", storage);
    saveByokKey("claude", "c-key", storage);
    expect(loadByokKey("gemini", storage)).toBe("g-key");
    expect(loadByokKey("claude", storage)).toBe("c-key");
  });
});

describe("BYOK requests", () => {
  it("requires a key", async () => {
    await expect(askByok("openai", "hi", { key: "" })).rejects.toBeInstanceOf(
      ByokError,
    );
  });

  it("calls Gemini with the key in a header and parses text", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(
      jsonResponse({ candidates: [{ content: { parts: [{ text: "a, b" }] } }] }),
    );

    const text = await askByok("gemini", "prompt", { key: "g key", fetchImpl });
    expect(text).toBe("a, b");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
    );
    expect(init?.method).toBe("POST");
    expect((init?.headers as Record<string, string>)["x-goog-api-key"]).toBe(
      "g key",
    );
  });

  it("calls OpenAI with bearer auth", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(
      jsonResponse({ choices: [{ message: { content: "x, y" } }] }),
    );

    await askByok("openai", "prompt", { key: "sk-test", fetchImpl });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect((init?.headers as Record<string, string>).Authorization).toBe(
      "Bearer sk-test",
    );
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "prompt" }],
    });
  });

  it("calls Claude with its required headers", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(
      jsonResponse({ content: [{ text: "first" }, { text: "second" }] }),
    );

    const text = await askByok("claude", "prompt", { key: "sk-ant", fetchImpl });
    expect(text).toBe("first");
    const [, init] = fetchImpl.mock.calls[0];
    const headers = init?.headers as Record<string, string>;
    expect(headers["x-api-key"]).toBe("sk-ant");
    expect(headers["anthropic-version"]).toBe("2023-06-01");
    expect(headers["anthropic-dangerous-direct-browser-access"]).toBe("true");
  });

  it("does not leak the key in errors", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(new Response("denied", { status: 401 }));

    await expect(
      askByok("openrouter", "prompt", { key: "sk-secret", fetchImpl }),
    ).rejects.toThrow("HTTP 401");
    await expect(
      askByok("openrouter", "prompt", { key: "sk-secret", fetchImpl }),
    ).rejects.not.toThrow(/sk-secret/);
  });

  it("rejects empty model replies", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(jsonResponse({ choices: [] }));

    await expect(
      askByok("openai", "prompt", { key: "sk-test", fetchImpl }),
    ).rejects.toThrow("empty response");
  });
});
