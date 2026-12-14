"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { drafts, type Draft } from "@/lib/drafts";
import { saveDesign } from "@/lib/gallery-actions";

export function ImportDrafts() {
  const [items, setItems] = useState<Draft[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    drafts.list().then((list) => {
      if (!cancelled) setItems(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (items.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No local drafts in this browser.
      </p>
    );
  }

  const importAll = async () => {
    setBusy(true);
    setMessage("");
    let saved = 0;
    for (const draft of items) {
      const result = await saveDesign({
        title: draft.recipe.meta.name,
        recipe: draft.recipe,
        studio: "pattern",
      });
      if (result.ok) saved += 1;
    }
    setMessage(`${saved} of ${items.length} drafts imported.`);
    setBusy(false);
  };

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {items.length} local draft{items.length === 1 ? "" : "s"} found in this
        browser.
      </p>
      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => void importAll()}
      >
        {busy ? "Importing..." : "Import drafts"}
      </Button>
      {message ? (
        <p className="text-xs text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
