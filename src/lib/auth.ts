import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin, captcha } from "better-auth/plugins";

import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { sendEmail } from "@/lib/email";
import { passwordResetEmail, verificationEmail } from "@/lib/email-templates";

function createAuth() {
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL,
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      sendResetPassword: async ({ user, url }) => {
        const content = passwordResetEmail(user.name, url);
        await sendEmail({
          to: user.email,
          subject: content.subject,
          html: content.html,
          text: content.text,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        const content = verificationEmail(user.name, url);
        await sendEmail({
          to: user.email,
          subject: content.subject,
          html: content.html,
          text: content.text,
        });
      },
    },
    plugins: [
      admin(),
      // Enforced only when a secret is configured; the sign-up form renders
      // the widget with the matching site key.
      ...(turnstileSecret
        ? [
            captcha({
              provider: "cloudflare-turnstile",
              secretKey: turnstileSecret,
              endpoints: ["/sign-up/email"],
            }),
          ]
        : []),
      nextCookies(),
    ],
    // Shared Upstash limits live in the route handler (lib/auth-rate-limit.ts);
    // Better Auth's per-instance memory store would not be shared on Vercel.
    rateLimit: { enabled: false },
  });
}

export type Auth = ReturnType<typeof createAuth>;

const globalForAuth = globalThis as unknown as { microstockAuth?: Auth };

/** Lazily built so builds and tests never need runtime secrets at import. */
export function getAuth(): Auth {
  globalForAuth.microstockAuth ??= createAuth();
  return globalForAuth.microstockAuth;
}
