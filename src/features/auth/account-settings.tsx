"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function AccountSettings({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const router = useRouter();
  const [nameValue, setNameValue] = useState(name);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const saveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = nameValue.trim();
    if (!trimmed) {
      setMessage("Enter your name");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const { error } = await authClient.updateUser({ name: trimmed });
      if (error) {
        setMessage(error.message ?? "Could not update your profile.");
        return;
      }
      setMessage("Profile updated.");
      router.refresh();
    } catch {
      setMessage("Could not update your profile. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    setBusy(true);
    setMessage("");
    try {
      const { error } = await authClient.deleteUser({ callbackURL: "/" });
      if (error) {
        setMessage(error.message ?? "Could not delete the account.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setMessage("Could not delete the account. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <form className="space-y-2" onSubmit={saveName} noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="account-name">Display name</Label>
          <Input
            id="account-name"
            value={nameValue}
            onChange={(event) => setNameValue(event.target.value)}
            autoComplete="name"
          />
        </div>
        <Button type="submit" size="sm" disabled={busy}>
          Save profile
        </Button>
      </form>

      <div className="space-y-2 border-t pt-4">
        <h2 className="text-sm font-semibold">Delete account</h2>
        <p className="text-xs text-muted-foreground">
          Removes {email}, your designs, collections and favorites. Security
          audit rows stay but are no longer linked to you.
        </p>
        {confirming ? (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="destructive"
              disabled={busy}
              onClick={() => void deleteAccount()}
            >
              Yes, delete everything
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setConfirming(true)}
          >
            Delete account
          </Button>
        )}
      </div>

      {message ? (
        <p className="text-xs text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
