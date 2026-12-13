"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Status = "pending" | "success" | "error" | "invalid";

function VerifyEmailStatus() {
  const params = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState<Status>(token ? "pending" : "invalid");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    authClient.verifyEmail({ query: { token } }).then(({ error }) => {
      if (!cancelled) setStatus(error ? "error" : "success");
    }).catch(() => {
      if (!cancelled) setStatus("error");
    });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (status === "pending") {
    return <p className="text-sm text-muted-foreground">Verifying your email...</p>;
  }
  if (status === "success") {
    return (
      <div className="space-y-3" role="status">
        <p className="text-sm">Email verified. You are all set.</p>
        <Button
          className="w-full"
          variant="outline"
          nativeButton={false}
          render={<Link href="/" />}
        >
          Continue
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-3" role="alert">
      <p className="text-sm text-destructive">
        {status === "invalid"
          ? "This link is missing its token."
          : "This link is invalid or has already been used."}
      </p>
      <Button
        className="w-full"
        variant="outline"
        nativeButton={false}
        render={<Link href="/sign-in" />}
      >
        Back to sign in
      </Button>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto w-full max-w-sm space-y-4 px-4 py-16">
      <h1 className="text-center font-heading text-2xl font-bold tracking-tight">
        Verify email
      </h1>
      <div className="rounded-xl border bg-card p-4">
        <Suspense fallback={<p className="text-sm">Loading...</p>}>
          <VerifyEmailStatus />
        </Suspense>
      </div>
    </div>
  );
}
