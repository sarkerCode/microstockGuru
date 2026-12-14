export type TurnstileCheck = { ok: true } | { ok: false; error: string };

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verify a Turnstile token server-side. When no secret is configured the
 * feature is simply off (local development without keys).
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  options: {
    secret?: string | null;
    fetchImpl?: typeof fetch;
    remoteIp?: string;
  } = {},
): Promise<TurnstileCheck> {
  const secret =
    options.secret === undefined
      ? process.env.TURNSTILE_SECRET_KEY
      : options.secret;
  if (!secret) return { ok: true };
  if (!token) return { ok: false, error: "Complete the verification first." };

  const body = new URLSearchParams({ secret, response: token });
  if (options.remoteIp) body.set("remoteip", options.remoteIp);

  const response = await (options.fetchImpl ?? fetch)(SITEVERIFY_URL, {
    method: "POST",
    body,
  });
  if (!response.ok) {
    return { ok: false, error: "Verification is unavailable. Try again." };
  }

  const payload: unknown = await response.json();
  const success =
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    (payload as { success?: unknown }).success === true;

  return success
    ? { ok: true }
    : { ok: false, error: "Verification failed. Try again." };
}
