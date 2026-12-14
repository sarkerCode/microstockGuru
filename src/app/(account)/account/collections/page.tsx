import { desc, eq } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { collection, collectionItem, design } from "@/db/schema";
import { CollectionCreate } from "@/features/auth/collection-create";
import { deleteCollectionAction } from "@/lib/gallery-actions";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Collections",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function CollectionsPage() {
  const session = await requireUser();
  const db = getDb();

  const rows = await db
    .select({
      id: collection.id,
      name: collection.name,
      designId: design.id,
      title: design.title,
    })
    .from(collection)
    .leftJoin(collectionItem, eq(collectionItem.collectionId, collection.id))
    .leftJoin(design, eq(collectionItem.designId, design.id))
    .where(eq(collection.userId, session.user.id))
    .orderBy(desc(collection.createdAt));

  const grouped = new Map<
    string,
    { name: string; items: { id: string; title: string }[] }
  >();
  for (const row of rows) {
    const entry = grouped.get(row.id) ?? { name: row.name, items: [] };
    if (row.designId && row.title) {
      entry.items.push({ id: row.designId, title: row.title });
    }
    grouped.set(row.id, entry);
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Collections
        </h1>
        <p className="text-sm text-muted-foreground">
          Group designs you like. Add designs from their share page.
        </p>
      </header>

      <section className="rounded-xl border bg-card p-3">
        <CollectionCreate />
      </section>

      {grouped.size === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          No collections yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {[...grouped.entries()].map(([id, entry]) => (
            <li key={id} className="space-y-2 rounded-xl border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">{entry.name}</h2>
                <form action={deleteCollectionAction.bind(null, id)}>
                  <Button
                    type="submit"
                    size="icon-sm"
                    variant="outline"
                    aria-label={`Delete ${entry.name}`}
                  >
                    <Trash2 />
                  </Button>
                </form>
              </div>
              {entry.items.length === 0 ? (
                <p className="text-xs text-muted-foreground">Empty.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5 text-xs">
                  {entry.items.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/d/${item.id}`}
                        className="rounded-full border px-2 py-0.5 underline-offset-4 hover:underline"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
