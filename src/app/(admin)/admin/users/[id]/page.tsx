import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Forbidden } from "@/components/forbidden";
import { Badge } from "@/components/ui/badge";
import { getDb } from "@/db";
import { auditLog, design, user } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "User detail",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  const { id } = await params;
  const db = getDb();
  const [account] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.id, id))
    .limit(1);
  if (!account) notFound();

  const designs = await db
    .select({ id: design.id, title: design.title, visibility: design.visibility })
    .from(design)
    .where(eq(design.userId, id))
    .orderBy(desc(design.createdAt))
    .limit(50);

  const audit = await db
    .select({
      id: auditLog.id,
      action: auditLog.action,
      targetType: auditLog.targetType,
      targetId: auditLog.targetId,
      meta: auditLog.meta,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .where(eq(auditLog.actorId, id))
    .orderBy(desc(auditLog.createdAt))
    .limit(50);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          {account.name}
        </h1>
        <p className="text-sm text-muted-foreground">{account.email}</p>
        <div className="flex flex-wrap items-center gap-1 text-xs">
          <Badge variant={account.role === "admin" ? "default" : "secondary"}>
            {account.role ?? "user"}
          </Badge>
          {account.banned ? <Badge variant="destructive">banned</Badge> : null}
          <Badge variant="outline">
            {account.emailVerified ? "verified" : "not verified"}
          </Badge>
          <span className="text-muted-foreground">
            joined {account.createdAt.toISOString().slice(0, 10)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          <Link href="/admin" className="underline underline-offset-4">
            Back to users
          </Link>
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Designs ({designs.length})</h2>
        {designs.length === 0 ? (
          <p className="text-sm text-muted-foreground">None.</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5 text-xs">
            {designs.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/d/${item.id}`}
                  className="rounded-full border px-2 py-0.5 underline-offset-4 hover:underline"
                >
                  {item.title} · {item.visibility}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Audit trail ({audit.length})</h2>
        {audit.length === 0 ? (
          <p className="text-sm text-muted-foreground">No recorded actions.</p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card text-xs">
            {audit.map((entry) => (
              <li key={entry.id} className="flex flex-wrap gap-2 p-2">
                <span className="font-mono">{entry.action}</span>
                <span className="text-muted-foreground">
                  {entry.targetType ?? "-"} {entry.targetId?.slice(0, 8) ?? ""}
                </span>
                <span className="ml-auto text-muted-foreground">
                  {entry.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
