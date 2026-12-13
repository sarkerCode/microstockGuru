"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fieldErrors, signUpSchema } from "@/features/auth/validation";
import { authClient } from "@/lib/auth-client";

type Values = { name: string; email: string; password: string };

const EMPTY: Values = { name: "", email: "", password: "" };

export function SignUpForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);

  const update =
    (field: keyof Values) => (event: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
    };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = fieldErrors(signUpSchema, values);
    setErrors(parsed.errors);
    setMessage("");
    if (!parsed.data) return;

    setBusy(true);
    try {
      const { error } = await authClient.signUp.email(parsed.data);
      if (error) {
        setMessage(error.message ?? "Sign-up failed. Try again.");
        return;
      }
      setCreated(true);
    } catch {
      setMessage("Sign-up failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (created) {
    return (
      <div className="space-y-3" role="status">
        <p className="text-sm">
          Account created. We sent a verification link to your email.
        </p>
        <Button
          className="w-full"
          variant="outline"
          nativeButton={false}
          render={<Link href="/sign-in" />}
        >
          Go to sign in
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-3" onSubmit={submit} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="sign-up-name">Name</Label>
        <Input
          id="sign-up-name"
          autoComplete="name"
          value={values.name}
          onChange={update("name")}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "sign-up-name-error" : undefined}
        />
        {errors.name ? (
          <p id="sign-up-name-error" className="text-xs text-destructive">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sign-up-email">Email</Label>
        <Input
          id="sign-up-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={update("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "sign-up-email-error" : undefined}
        />
        {errors.email ? (
          <p id="sign-up-email-error" className="text-xs text-destructive">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sign-up-password">Password</Label>
        <Input
          id="sign-up-password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={update("password")}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "sign-up-password-error" : undefined
          }
        />
        {errors.password ? (
          <p id="sign-up-password-error" className="text-xs text-destructive">
            {errors.password}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">At least 8 characters.</p>
        )}
      </div>

      {message ? (
        <p className="text-xs text-destructive" role="alert">
          {message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Creating account..." : "Create account"}
      </Button>
    </form>
  );
}
