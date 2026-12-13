"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fieldErrors, signInSchema } from "@/features/auth/validation";
import { authClient } from "@/lib/auth-client";

type Values = { email: string; password: string };

const EMPTY: Values = { email: "", password: "" };

export function SignInForm() {
  const router = useRouter();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const update =
    (field: keyof Values) => (event: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
    };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = fieldErrors(signInSchema, values);
    setErrors(parsed.errors);
    setMessage("");
    if (!parsed.data) return;

    setBusy(true);
    try {
      const { error } = await authClient.signIn.email(parsed.data);
      if (error) {
        setMessage(error.message ?? "Sign-in failed. Check your details.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setMessage("Sign-in failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="space-y-3" onSubmit={submit} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="sign-in-email">Email</Label>
        <Input
          id="sign-in-email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={update("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "sign-in-email-error" : undefined}
        />
        {errors.email ? (
          <p id="sign-in-email-error" className="text-xs text-destructive">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="sign-in-password">Password</Label>
        <Input
          id="sign-in-password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={update("password")}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "sign-in-password-error" : undefined
          }
        />
        {errors.password ? (
          <p id="sign-in-password-error" className="text-xs text-destructive">
            {errors.password}
          </p>
        ) : null}
      </div>

      {message ? (
        <p className="text-xs text-destructive" role="alert">
          {message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
