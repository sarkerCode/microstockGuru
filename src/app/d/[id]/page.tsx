import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DesignThumb } from "@/components/design-thumb";
import { RemixButton } from "@/components/remix-button";
import { Badge } from "@/components/ui/badge";
import { getDb } from "@/db";
import { canView, getDesign } from "@/lib/designs";
import { getSession } from "@/lib/session";
import { recipeSchema } from "@/recipe/schema";

// Reads params, the session and the database: render per request.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const row = await getDesign(getDb(), id);
  return { title: row ? `${row.title} · Gallery` : "Design" };
}

export default async function DesignSharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await getDesign(getDb(), id);
  if (!row) notFound();

  const session = await getSession();
  // Private designs answer 404 to everyone else instead of revealing them.
  if (!canView(row, session?.user.id)) notFound();

  const isOwner = session?.user.id === row.userId;
  const recipe = recipeSchema.safeParse(row.recipe);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10">
      <DesignThumb
        recipe={row.recipe}
        label={row.title}
        className="aspect-square w-full"
      />

      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            {row.title}
          </h1>
          <p className="text-xs text-muted-foreground">
            {row.studio} · saved {row.createdAt.toISOString().slice(0, 10)} ·
            recipe v{row.recipeVersion} · engine {row.engineVersion}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant="secondary">{row.visibility}</Badge>
          {isOwner ? <Badge variant="outline">yours</Badge> : null}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {recipe.success ? <RemixButton recipe={recipe.data} /> : null}
        <p className="text-sm text-muted-foreground">
          This preview is generated from the stored recipe. No image was
          uploaded.
        </p>
      </div>
    </div>
  );
}
