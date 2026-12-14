import type { Metadata } from "next";
import Link from "next/link";

import { DesignThumb } from "@/components/design-thumb";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { decodeCursor, encodeCursor, listPublicDesigns } from "@/lib/designs";

export const metadata: Metadata = {
  title: "Gallery",
};

const PAGE_SIZE = 24;

// Reads the database, so the route renders per request.
export const instant = false;

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const { cursor: cursorParam } = await searchParams;
  const rows = await listPublicDesigns(
    getDb(),
    decodeCursor(cursorParam),
    PAGE_SIZE,
  );
  const items = rows.slice(0, PAGE_SIZE);
  const last = items[items.length - 1];
  const nextCursor =
    rows.length > PAGE_SIZE && last
      ? encodeCursor({ createdAt: last.createdAt, id: last.id })
      : null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-10">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Public gallery
        </h1>
        <p className="text-sm text-muted-foreground">
          Designs published by the community. Open one to remix its recipe.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nothing public yet. Save a design with visibility &quot;Public
          gallery&quot; to be the first.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/d/${item.id}`}
                className="block rounded-xl border bg-card p-2 transition-colors hover:border-ring"
              >
                <DesignThumb
                  recipe={item.recipe}
                  label={item.title}
                  className="aspect-square w-full"
                />
                <div className="flex items-center justify-between gap-2 px-1 pt-2 text-xs">
                  <span className="truncate font-medium">{item.title}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {item.studio}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {nextCursor ? (
        <div className="text-center">
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Link href={`/gallery?cursor=${encodeURIComponent(nextCursor)}`} />
            }
          >
            Load more
          </Button>
        </div>
      ) : null}
    </div>
  );
}
