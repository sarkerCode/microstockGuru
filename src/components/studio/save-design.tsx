"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DesignVisibility } from "@/db/schema";
import { saveDesign } from "@/lib/gallery-actions";
import { authClient } from "@/lib/auth-client";
import { useStudio } from "@/store/studio";

export function SaveDesign({ studio = "pattern" }: { studio?: string }) {
  const recipe = useStudio((state) => state.recipe);
  const { data: session, isPending } = authClient.useSession();
  const [title, setTitle] = useState("");
  const [visibility, setVisibility] = useState<DesignVisibility>("private");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (isPending) return null;
  if (!session) {
    return (
      <section className="rounded-xl border bg-card p-3 text-xs text-muted-foreground">
        <Link href="/sign-in" className="underline underline-offset-4">
          Sign in
        </Link>{" "}
        to save this design to your account.
      </section>
    );
  }

  const save = async () => {
    setBusy(true);
    setMessage("");
    try {
      const result = await saveDesign({
        title: title || recipe.meta.name,
        recipe,
        studio,
        visibility,
      });
      setMessage(
        result.ok
          ? "Saved to your designs."
          : (result.error ?? "Could not save."),
      );
    } catch {
      setMessage("Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-2 rounded-xl border bg-card p-3">
      <h2 className="text-sm font-semibold">Save design</h2>
      <div className="space-y-1.5">
        <Label htmlFor="save-title" className="text-xs">
          Title
        </Label>
        <Input
          id="save-title"
          value={title}
          placeholder={recipe.meta.name}
          maxLength={120}
          onChange={(event) => setTitle(event.target.value)}
          className="h-7 text-xs"
        />
      </div>
      <Select
        value={visibility}
        onValueChange={(value) =>
          setVisibility((value ?? "private") as DesignVisibility)
        }
      >
        <SelectTrigger aria-label="Visibility" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="private">Private</SelectItem>
          <SelectItem value="unlisted">Unlisted (link only)</SelectItem>
          <SelectItem value="public">Public gallery</SelectItem>
        </SelectContent>
      </Select>
      <Button
        className="w-full"
        size="sm"
        variant="outline"
        onClick={() => void save()}
        disabled={busy}
      >
        {busy ? "Saving..." : "Save to gallery"}
      </Button>
      {message ? (
        <p className="text-xs text-muted-foreground" role="status">
          {message}{" "}
          <Link href="/account/designs" className="underline underline-offset-4">
            View designs
          </Link>
        </p>
      ) : null}
    </section>
  );
}
