import { describe, expect, it } from "vitest";

import {
  bucketFor,
  checkAuthRateLimit,
  clientKey,
  DEFAULT_RULE,
  ruleFor,
  SENSITIVE_RULE,
  SIGN_IN_RULE,
  tooManyRequests,
} from "@/lib/auth-rate-limit";

function request(path: string, method = "POST", ip = "203.0.113.1"): Request {
  return new Request(`http://localhost:3000${path}`, {
    method,
    headers: { "x-forwarded-for": `${ip}, 10.0.0.1` },
  });
}

describe("auth rate limits", () => {
  it("picks a rule per endpoint", () => {
    expect(ruleFor("/api/auth/sign-in/email", "POST")).toBe(SIGN_IN_RULE);
    expect(ruleFor("/api/auth/sign-up/email", "POST")).toBe(SENSITIVE_RULE);
    expect(ruleFor("/api/auth/request-password-reset", "POST")).toBe(
      SENSITIVE_RULE,
    );
    expect(ruleFor("/api/auth/reset-password", "POST")).toBe(SENSITIVE_RULE);
    expect(ruleFor("/api/auth/get-session", "GET")).toBe(DEFAULT_RULE);
    expect(ruleFor("/api/auth/sign-out", "POST")).toBe(DEFAULT_RULE);
  });

  it("buckets endpoints so one limit does not consume another", () => {
    expect(bucketFor("/api/auth/sign-in/email", "POST")).toBe("sign-in");
    expect(bucketFor("/api/auth/sign-up/email", "POST")).toBe("sensitive");
    expect(bucketFor("/api/auth/get-session", "GET")).toBe("default");
  });

  it("reads the client IP from proxy headers", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe(
      "1.2.3.4",
    );
    expect(clientKey(new Headers({ "x-real-ip": "9.9.9.9" }))).toBe("9.9.9.9");
    expect(clientKey(new Headers())).toBe("unknown");
  });

  it("blocks repeated sign-ups from one IP but not others", async () => {
    const now = () => 1_000;
    const deps = { config: null, allowMemoryFallback: true, now };

    for (let attempt = 1; attempt <= 5; attempt++) {
      const result = await checkAuthRateLimit(
        request("/api/auth/sign-up/email", "POST", "198.51.100.7"),
        deps,
      );
      expect(result.success).toBe(true);
    }

    const blocked = await checkAuthRateLimit(
      request("/api/auth/sign-up/email", "POST", "198.51.100.7"),
      deps,
    );
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);

    const other = await checkAuthRateLimit(
      request("/api/auth/sign-up/email", "POST", "198.51.100.8"),
      deps,
    );
    expect(other.success).toBe(true);
  });

  it("returns a 429 with retry information", async () => {
    const response = tooManyRequests({
      success: false,
      limit: 5,
      remaining: 0,
      reset: Date.now() + 30_000,
    });
    expect(response.status).toBe(429);
    expect(Number(response.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(await response.json()).toEqual({ error: "Too many requests" });
  });
});
