"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fieldErrors, emailField } from "@/features/auth/validation";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = fieldErrors(emailField, email);
    setMessage(parsed.errors.form ?? "");
    if (!parsed.data) return;

    setBusy(true);
    try {
      await authClient.requestPasswordReset({
        email: parsed.data,
        redirectTo: "/sign-in",
      });
      // Always the same answer: do not reveal whether the account exists.
      setSent(true);
    } catch {
      setMessage("Request failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm space-y-4 px-4 py-16">
      <div className="space-y-1 text-center">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Reset your password
        </h1>
        <p className="text-sm text-muted-foreground">
          We will email you a one-use link.
        </p>
      </div>
      <div className="rounded-xl border bg-card p-4">
        {sent ? (
          <p className="text-sm" role="status">
            If that address has an account, the reset link is on its way.
          </p>
        ) : (
          <form className="space-y-3" onSubmit={submit} noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="forgot-email">Email</Label>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-describedby={message ? "forgot-error" : undefined}
              />
            </div>
            {message ? (
              <p id="forgot-error" className="text-xs text-destructive" role="alert">
                {message}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Sending..." : "Send reset link"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
