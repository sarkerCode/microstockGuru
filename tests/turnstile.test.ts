import { describe, expect, it, vi } from "vitest";

import { verifyTurnstile } from "@/lib/turnstile";

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("turnstile", () => {
  it("is off without a secret", async () => {
    expect(
      await verifyTurnstile(undefined, { secret: null }),
    ).toEqual({ ok: true });
  });

  it("requires a token when configured", async () => {
    const result = await verifyTurnstile("", { secret: "secret" });
    expect(result.ok).toBe(false);
  });

  it("posts the token to siteverify and accepts success", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(jsonResponse({ success: true }));

    const result = await verifyTurnstile("token-1", {
      secret: "secret-1",
      fetchImpl,
      remoteIp: "203.0.113.5",
    });
    expect(result).toEqual({ ok: true });

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    );
    expect(init?.method).toBe("POST");
    const body = init?.body as URLSearchParams;
    expect(body.get("secret")).toBe("secret-1");
    expect(body.get("response")).toBe("token-1");
    expect(body.get("remoteip")).toBe("203.0.113.5");
  });

  it("rejects failed and unavailable checks", async () => {
    const failed = vi.fn<typeof fetch>();
    failed.mockResolvedValue(jsonResponse({ success: false }));
    expect(await verifyTurnstile("token", { secret: "s", fetchImpl: failed })).toEqual({
      ok: false,
      error: "Verification failed. Try again.",
    });

    const down = vi.fn<typeof fetch>();
    down.mockResolvedValue(new Response("nope", { status: 503 }));
    expect(await verifyTurnstile("token", { secret: "s", fetchImpl: down })).toEqual({
      ok: false,
      error: "Verification is unavailable. Try again.",
    });
  });
});
