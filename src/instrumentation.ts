import { errorLogPayload } from "@/lib/error-log";

export async function onRequestError(
  error: unknown,
  request: { path: string; method: string },
  context: { routePath: string },
) {
  console.error("[request-error]", errorLogPayload(error, request, context));
}
