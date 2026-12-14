import { toNextJsHandler } from "better-auth/next-js";

import { getAuth } from "@/lib/auth";
import { checkAuthRateLimit, tooManyRequests } from "@/lib/auth-rate-limit";

const auth = toNextJsHandler((request) => getAuth().handler(request));

const limited =
  (run: (request: Request) => Promise<Response>) =>
  async (request: Request): Promise<Response> => {
    const result = await checkAuthRateLimit(request);
    if (!result.success) return tooManyRequests(result);
    return run(request);
  };

export const GET = limited(auth.GET);
export const POST = limited(auth.POST);
export const PATCH = limited(auth.PATCH);
export const PUT = limited(auth.PUT);
export const DELETE = limited(auth.DELETE);
