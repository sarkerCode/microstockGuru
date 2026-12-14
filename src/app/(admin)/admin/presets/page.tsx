import { desc, isNull } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";

import { Forbidden } from "@/components/forbidden";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getDb } from "@/db";
import { preset } from "@/db/schema";
import { deleteSystemPreset, importSystemPresets } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "System presets",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AdminPresetsPage() {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  const systemPresets = await getDb()
    .select({
      id: preset.id,
      name: preset.name,
      category: preset.category,
      studio: preset.studio,
    })
    .from(preset)
    .where(isNull(preset.ownerId))
    .orderBy(desc(preset.createdAt))
    .limit(100);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          System presets
        </h1>
        <p className="text-sm text-muted-foreground">
          Presets available to everyone. Import a JSON object or an array of
          {" "}
          <code className="text-xs">{`{ name, category?, studio?, recipe }`}</code>.
        </p>
        <p className="text-xs text-muted-foreground">
          <Link href="/admin" className="underline underline-offset-4">
            Back to users
          </Link>
        </p>
      </header>

      <form action={importSystemPresets} className="space-y-2 rounded-xl border bg-card p-3">
        <label htmlFor="preset-json" className="text-sm font-semibold">
          Import JSON
        </label>
        <Textarea
          id="preset-json"
          name="json"
          rows={8}
          placeholder='{ "name": "Citrus tiles", "category": "Botanical", "recipe": { ... } }'
          className="font-mono text-xs"
        />
        <Button type="submit" size="sm" variant="outline">
          Import presets
        </Button>
      </form>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">
          Imported presets ({systemPresets.length})
        </h2>
        {systemPresets.length === 0 ? (
          <p className="text-sm text-muted-foreground">None yet.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {systemPresets.map((item) => (
              <li key={item.id} className="flex items-center gap-2 p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.studio}</p>
                </div>
                <Badge variant="secondary">{item.category}</Badge>
                <form action={deleteSystemPreset}>
                  <input type="hidden" name="presetId" value={item.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Delete
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
