"use client";

import { Heart } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toggleFavoriteAction } from "@/lib/gallery-actions";

export function FavoriteButton({
  designId,
  initial,
}: {
  designId: string;
  initial: boolean;
}) {
  const [favorited, setFavorited] = useState(initial);
  const [busy, setBusy] = useState(false);

  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={favorited}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          setFavorited(await toggleFavoriteAction(designId));
        } finally {
          setBusy(false);
        }
      }}
    >
      <Heart className={favorited ? "fill-current" : ""} />
      {favorited ? "Favorited" : "Favorite"}
    </Button>
  );
}
