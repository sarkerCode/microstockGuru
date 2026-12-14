import {
  rateLimit,
  type RateLimitDependencies,
  type RateLimitResult,
} from "@/lib/rate-limit";

export type RateLimitRule = { limit: number; windowMs: number };

/** Sensitive account endpoints: sign-up, password reset, verification emails. */
export const SENSITIVE_RULE: RateLimitRule = { limit: 5, windowMs: 15 * 60_000 };
/** Credential stuffing target. */
export const SIGN_IN_RULE: RateLimitRule = { limit: 10, windowMs: 5 * 60_000 };
export const DEFAULT_RULE: RateLimitRule = { limit: 60, windowMs: 60_000 };

export function ruleFor(pathname: string, method: string): RateLimitRule {
  if (method !== "POST") return DEFAULT_RULE;

  const path = pathname.replace(/^\/api\/auth/, "");
  if (path.startsWith("/sign-in")) return SIGN_IN_RULE;
  if (
    [
      "/sign-up",
      "/forget-password",
      "/request-password-reset",
      "/reset-password",
      "/send-verification-email",
    ].some((prefix) => path.startsWith(prefix))
  ) {
    return SENSITIVE_RULE;
  }
  return DEFAULT_RULE;
}

export function bucketFor(pathname: string, method: string): string {
  const rule = ruleFor(pathname, method);
  if (rule === SIGN_IN_RULE) return "sign-in";
  if (rule === SENSITIVE_RULE) return "sensitive";
  return "default";
}

/** Vercel sets x-forwarded-for; there is no trusted client value otherwise. */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}

export function checkAuthRateLimit(
  request: Request,
  dependencies: RateLimitDependencies = {},
): Promise<RateLimitResult> {
  const { pathname } = new URL(request.url);
  const bucket = bucketFor(pathname, request.method);
  const key = `auth:${clientKey(request.headers)}:${bucket}`;
  return rateLimit(key, ruleFor(pathname, request.method), dependencies);
}

export function tooManyRequests(result: RateLimitResult): Response {
  const retryAfter = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));
  return new Response(JSON.stringify({ error: "Too many requests" }), {
    status: 429,
    headers: {
      "Content-Type": "application/json",
      "Retry-After": String(retryAfter),
    },
  });
}
