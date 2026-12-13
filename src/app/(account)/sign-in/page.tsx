import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/features/auth/auth-card";
import { SignInForm } from "@/features/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to save designs and use the gallery."
      footer={
        <>
          <p>
            <Link
              href="/forgot-password"
              className="underline underline-offset-4"
            >
              Forgot password?
            </Link>
          </p>
          <p>
            New here?{" "}
            <Link href="/sign-up" className="underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </>
      }
    >
      <SignInForm />
    </AuthCard>
  );
}
