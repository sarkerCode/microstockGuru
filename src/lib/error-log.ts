const LONG_TOKEN = /[A-Za-z0-9+/=_-]{80,}/g;

export function sanitizeMessage(message: string) {
  return message.replace(LONG_TOKEN, "[redacted]").slice(0, 200);
}

export function errorLogPayload(
  error: unknown,
  request: { path: string; method: string },
  context: { routePath: string },
) {
  const digest =
    error && typeof error === "object" && "digest" in error
      ? String((error as { digest?: unknown }).digest)
      : undefined;

  return {
    name: error instanceof Error ? error.name : "UnknownError",
    message: sanitizeMessage(
      error instanceof Error ? error.message : "Unknown error",
    ),
    digest,
    path: request.path,
    method: request.method,
    route: context.routePath,
  };
}
