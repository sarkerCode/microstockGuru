import type { Metadata } from "next";

import { ResetPasswordForm } from "@/features/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Reset password",
};

// The token segment is runtime data: allow a blocking dynamic render.
export const instant = false;

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <div className="mx-auto w-full max-w-sm space-y-4 px-4 py-16">
      <div className="space-y-1 text-center">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Choose a new password
        </h1>
        <p className="text-sm text-muted-foreground">
          This link works once and expires in one hour.
        </p>
      </div>
      <div className="rounded-xl border bg-card p-4">
        <ResetPasswordForm token={token} />
      </div>
    </div>
  );
}
