"use client";

import Link from "next/link";
import { use, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8) {
      setMessage("Use at least 8 characters");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (error) {
        setMessage(error.message ?? "This link is invalid or has expired.");
        return;
      }
      setDone(true);
    } catch {
      setMessage("Reset failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-3" role="status">
        <p className="text-sm">Password updated.</p>
        <Button
          className="w-full"
          variant="outline"
          nativeButton={false}
          render={<Link href="/sign-in" />}
        >
          Sign in
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-3" onSubmit={submit} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="reset-password">New password</Label>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-describedby={message ? "reset-error" : undefined}
        />
        <p className="text-xs text-muted-foreground">At least 8 characters.</p>
      </div>

      {message ? (
        <p id="reset-error" className="text-xs text-destructive" role="alert">
          {message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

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
