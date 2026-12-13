import { describe, expect, it, vi } from "vitest";

import { rateLimit, rateLimitConfig } from "@/lib/rate-limit";

const CONFIG = { url: "https://redis.example.com", token: "token_test" };

function pipelineResponse(counter: number, ttl: number) {
  return new Response(
    JSON.stringify([{ result: counter }, { result: 1 }, { result: ttl }]),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

describe("rate limit", () => {
  it("reads the Upstash configuration when both values exist", () => {
    expect(rateLimitConfig({})).toBeNull();
    expect(
      rateLimitConfig({
        UPSTASH_REDIS_REST_URL: "https://redis.example.com/",
        UPSTASH_REDIS_REST_TOKEN: "token_test",
      }),
    ).toEqual(CONFIG);
  });

  it("counts down in the shared store and blocks past the limit", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl
      .mockResolvedValueOnce(pipelineResponse(1, 60_000))
      .mockResolvedValueOnce(pipelineResponse(2, 55_000))
      .mockResolvedValueOnce(pipelineResponse(3, 50_000));

    const now = () => 1_000_000;
    const options = { limit: 2, windowMs: 60_000 };
    const first = await rateLimit("sign-in", options, {
      config: CONFIG,
      fetchImpl,
      now,
    });
    const second = await rateLimit("sign-in", options, {
      config: CONFIG,
      fetchImpl,
      now,
    });
    const third = await rateLimit("sign-in", options, {
      config: CONFIG,
      fetchImpl,
      now,
    });

    expect(first).toEqual({
      success: true,
      limit: 2,
      remaining: 1,
      reset: 1_060_000,
    });
    expect(second.success).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.success).toBe(false);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://redis.example.com/pipeline");
    expect(init?.headers).toEqual({
      Authorization: "Bearer token_test",
      "Content-Type": "application/json",
    });
    expect(JSON.parse(String(init?.body))).toEqual([
      ["INCR", "rl:sign-in"],
      ["PEXPIRE", "rl:sign-in", 60_000, "NX"],
      ["PTTL", "rl:sign-in"],
    ]);
  });

  it("throws when the store rejects the request", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(new Response("nope", { status: 500 }));

    await expect(
      rateLimit("save", { limit: 1, windowMs: 1000 }, { config: CONFIG, fetchImpl }),
    ).rejects.toThrow("HTTP 500");
  });

  it("throws when the store returns an invalid counter", async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    fetchImpl.mockResolvedValue(
      new Response(JSON.stringify([{ result: "NaN" }]), { status: 200 }),
    );

    await expect(
      rateLimit("save", { limit: 1, windowMs: 1000 }, { config: CONFIG, fetchImpl }),
    ).rejects.toThrow("invalid counter");
  });

  it("uses the in-memory fallback outside production", async () => {
    let timestamp = 0;
    const now = () => timestamp;
    const options = { limit: 1, windowMs: 1000 };

    const first = await rateLimit("draft", options, {
      config: null,
      allowMemoryFallback: true,
      now,
    });
    const second = await rateLimit("draft", options, {
      config: null,
      allowMemoryFallback: true,
      now,
    });
    timestamp = 1001;
    const third = await rateLimit("draft", options, {
      config: null,
      allowMemoryFallback: true,
      now,
    });

    expect(first.success).toBe(true);
    expect(second.success).toBe(false);
    expect(third.success).toBe(true);
  });

  it("refuses to fall back to memory in production", async () => {
    await expect(
      rateLimit("sign-up", { limit: 1, windowMs: 1000 }, {
        config: null,
        allowMemoryFallback: false,
      }),
    ).rejects.toThrow("Rate limiting is not configured");
  });

  it("rejects invalid options", async () => {
    await expect(
      rateLimit("x", { limit: 0, windowMs: 1000 }, { config: CONFIG }),
    ).rejects.toBeInstanceOf(RangeError);
  });
});
