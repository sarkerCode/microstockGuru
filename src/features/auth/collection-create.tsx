"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCollectionAction } from "@/lib/gallery-actions";

export function CollectionCreate() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setMessage("");
        try {
          const result = await createCollectionAction(name);
          if (result.ok) setName("");
          else setMessage(result.error ?? "Could not create it.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="min-w-40 flex-1 space-y-1.5">
        <label htmlFor="collection-name" className="text-xs font-medium">
          New collection
        </label>
        <Input
          id="collection-name"
          value={name}
          maxLength={80}
          onChange={(event) => setName(event.target.value)}
          placeholder="Botanical set"
        />
      </div>
      <Button type="submit" size="sm" variant="outline" disabled={busy}>
        {busy ? "Creating..." : "Create"}
      </Button>
      {message ? (
        <p className="w-full text-xs text-destructive" role="alert">
          {message}
        </p>
      ) : null}
    </form>
  );
}
