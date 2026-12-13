import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

function createAuth() {
  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
    emailAndPassword: { enabled: true },
    plugins: [admin(), nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as { microstockAuth?: Auth };

/** Lazily built so builds and tests never need runtime secrets at import. */
export function getAuth(): Auth {
  globalForAuth.microstockAuth ??= createAuth();
  return globalForAuth.microstockAuth;
}
