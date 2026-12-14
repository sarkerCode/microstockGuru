import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/lib/auth";
import { checkAuthRateLimit, tooManyRequests } from "@/lib/auth-rate-limit";
import { isBlockedAuthRequest } from "@/lib/auth-policy";

const auth = toNextJsHandler((request) => getAuth().handler(request));

const limited =
  (run: (request: Request) => Promise<Response>) =>
  async (request: Request): Promise<Response> => {
    if (isBlockedAuthRequest(new URL(request.url).pathname)) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = await checkAuthRateLimit(request);
    if (!result.success) return tooManyRequests(result);
    return run(request);
  };

export const GET = limited(auth.GET);
export const POST = limited(auth.POST);
export const PATCH = limited(auth.PATCH);
export const PUT = limited(auth.PUT);
export const DELETE = limited(auth.DELETE);
