import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";

import { DesignThumb } from "@/components/design-thumb";
import { Forbidden } from "@/components/forbidden";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { design, report } from "@/db/schema";
import { moderateDesignAction } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Moderation",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function ModerationPage() {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  const db = getDb();
  const reports = await db
    .select({
      reportId: report.id,
      designId: design.id,
      title: design.title,
      recipe: design.recipe,
      reason: report.reason,
      status: report.status,
      createdAt: report.createdAt,
    })
    .from(report)
    .innerJoin(design, eq(report.designId, design.id))
    .orderBy(desc(report.createdAt))
    .limit(100);

  const hidden = await db
    .select({
      id: design.id,
      title: design.title,
      recipe: design.recipe,
    })
    .from(design)
    .where(eq(design.moderationStatus, "rejected"))
    .orderBy(desc(design.createdAt))
    .limit(50);

  const actions = (designId: string) => (
    <div className="flex flex-wrap gap-1">
      <form action={moderateDesignAction}>
        <input type="hidden" name="designId" value={designId} />
        <input type="hidden" name="action" value="hide" />
        <Button type="submit" size="sm" variant="destructive">
          Hide
        </Button>
      </form>
      <form action={moderateDesignAction}>
        <input type="hidden" name="designId" value={designId} />
        <input type="hidden" name="action" value="restore" />
        <Button type="submit" size="sm" variant="outline">
          Restore
        </Button>
      </form>
      <form action={moderateDesignAction}>
        <input type="hidden" name="designId" value={designId} />
        <input type="hidden" name="action" value="remove" />
        <Button type="submit" size="sm" variant="outline">
          Remove
        </Button>
      </form>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Moderation
        </h1>
        <p className="text-sm text-muted-foreground">
          Every decision is audited. Hiding removes a design from the public
          gallery; removing deletes it.
        </p>
        <p className="text-xs text-muted-foreground">
          <Link href="/admin" className="underline underline-offset-4">
            Back to users
          </Link>
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Reports ({reports.length})</h2>
        {reports.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            Nothing reported.
          </p>
        ) : (
          <ul className="space-y-2">
            {reports.map((item) => (
              <li
                key={item.reportId}
                className="flex flex-wrap items-start gap-3 rounded-xl border bg-card p-3 text-sm"
              >
                <DesignThumb
                  recipe={item.recipe}
                  label={item.title}
                  className="size-14 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <Link
                    href={`/d/${item.designId}`}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {item.reason}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                  </p>
                </div>
                <Badge variant="secondary">{item.status}</Badge>
                {actions(item.designId)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">
          Hidden designs ({hidden.length})
        </h2>
        {hidden.length === 0 ? (
          <p className="text-sm text-muted-foreground">None.</p>
        ) : (
          <ul className="space-y-2">
            {hidden.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 text-sm"
              >
                <DesignThumb
                  recipe={item.recipe}
                  label={item.title}
                  className="size-10 shrink-0"
                />
                <span className="min-w-0 flex-1 truncate">{item.title}</span>
                {actions(item.id)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
