import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DesignThumb } from "@/components/design-thumb";
import { getDb } from "@/db";
import { ImportDrafts } from "@/features/auth/import-drafts";
import { deleteDesignAction } from "@/lib/gallery-actions";
import { listUserDesigns, listUserFavorites } from "@/lib/designs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "My designs",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function MyDesignsPage() {
  const session = await requireUser();
  const db = getDb();
  const designs = await listUserDesigns(db, session.user.id);
  const favorites = await listUserFavorites(db, session.user.id);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-16">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            My designs
          </h1>
          <p className="text-sm text-muted-foreground">
            Saved recipes in the cloud. Click a design to open its share page.
          </p>
        </div>
        <Link
          href="/studio/pattern"
          className="text-sm underline underline-offset-4"
        >
          Open studio
        </Link>
      </header>

      <section className="space-y-2 rounded-xl border bg-card p-3">
        <h2 className="text-sm font-semibold">Import local drafts</h2>
        <ImportDrafts />
      </section>

      {designs.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Nothing saved yet. Build a pattern and use &quot;Save to gallery&quot;.
        </p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {designs.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-2 p-3 text-sm"
            >
              <DesignThumb
                recipe={item.recipe}
                label={item.title}
                className="size-12 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/d/${item.id}`}
                  className="truncate font-medium underline-offset-4 hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {item.studio} · {item.createdAt.toISOString().slice(0, 10)}
                </p>
              </div>
              <Badge variant="secondary">{item.visibility}</Badge>
              <form action={deleteDesignAction.bind(null, item.id)}>
                <Button
                  type="submit"
                  size="icon-sm"
                  variant="outline"
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 />
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
      {favorites.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Favorites</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {favorites.map((item) => (
              <li key={item.id} className="flex items-center gap-2 rounded-xl border bg-card p-2 text-sm">
                <DesignThumb
                  recipe={item.recipe}
                  label={item.title}
                  className="size-10 shrink-0"
                />
                <Link
                  href={`/d/${item.id}`}
                  className="truncate underline-offset-4 hover:underline"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
