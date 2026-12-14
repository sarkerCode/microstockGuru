"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addDesignToCollectionAction } from "@/lib/gallery-actions";

export function AddToCollection({
  designId,
  collections,
}: {
  designId: string;
  collections: { id: string; name: string }[];
}) {
  const [collectionId, setCollectionId] = useState(collections[0]?.id ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (collections.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={collectionId}
        onValueChange={(value) => setCollectionId(value ?? "")}
      >
        <SelectTrigger aria-label="Collection" className="h-8 w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {collections.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        variant="outline"
        disabled={busy || !collectionId}
        onClick={async () => {
          setBusy(true);
          setMessage("");
          try {
            const result = await addDesignToCollectionAction(
              collectionId,
              designId,
            );
            setMessage(result.ok ? "Added to the collection." : (result.error ?? "Could not add it."));
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Adding..." : "Add to collection"}
      </Button>
      {message ? (
        <p className="text-xs text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
