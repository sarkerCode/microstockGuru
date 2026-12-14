import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";

import { Forbidden } from "@/components/forbidden";
import { getDb } from "@/db";
import { auditLog } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Audit log",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AdminAuditPage() {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  const entries = await getDb()
    .select({
      id: auditLog.id,
      actorId: auditLog.actorId,
      action: auditLog.action,
      targetType: auditLog.targetType,
      targetId: auditLog.targetId,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .orderBy(desc(auditLog.createdAt))
    .limit(200);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Audit log
        </h1>
        <p className="text-sm text-muted-foreground">
          Latest {entries.length} entries. Actor ids are anonymized when an
          account is deleted.
        </p>
        <p className="text-xs text-muted-foreground">
          <Link href="/admin" className="underline underline-offset-4">
            Back to users
          </Link>
        </p>
      </header>

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
      ) : (
        <ul className="divide-y rounded-xl border bg-card text-xs">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-wrap gap-2 p-2">
              <span className="font-mono">{entry.action}</span>
              <span className="text-muted-foreground">
                {entry.targetType ?? "-"} {entry.targetId?.slice(0, 8) ?? ""}
              </span>
              <span className="text-muted-foreground">
                actor {entry.actorId ? entry.actorId.slice(0, 8) : "anonymized"}
              </span>
              <span className="ml-auto text-muted-foreground">
                {entry.createdAt.toISOString().slice(0, 16).replace("T", " ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
