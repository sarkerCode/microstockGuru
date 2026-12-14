import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";

import { Forbidden } from "@/components/forbidden";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { adminStats } from "@/lib/admin";
import { updateUserBan, updateUserRole } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AdminPage() {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  const users = await getDb()
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
    })
    .from(user)
    .orderBy(desc(user.createdAt))
    .limit(100);

  const stats = await adminStats(getDb());

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Admin · Users
        </h1>
        <p className="text-sm text-muted-foreground">
          Signed in as {session.user.email} · {users.length} users (newest
          first). Every change is audited, and the last admin is protected.
        </p>
        <p className="text-xs text-muted-foreground">
          {stats.users} users · {stats.designs} designs ({stats.publicDesigns}{" "}
          public) · {stats.openReports} open reports
        </p>
        <p className="text-xs text-muted-foreground">
          <Link href="/admin/moderation" className="underline underline-offset-4">
            Moderation queue
          </Link>{" "}
          ·{" "}
          <Link href="/admin/presets" className="underline underline-offset-4">
            System presets
          </Link>{" "}
          ·{" "}
          <Link href="/admin/audit" className="underline underline-offset-4">
            Audit log
          </Link>{" "}
          ·{" "}
          <Link href="/admin/calendar" className="underline underline-offset-4">
            Calendar events
          </Link>
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-2 font-medium">User</th>
              <th className="p-2 font-medium">Role</th>
              <th className="p-2 font-medium">Status</th>
              <th className="p-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => (
              <tr key={item.id} className="border-b last:border-0">
                <td className="p-2">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.email}</p>
                  <Link
                    href={`/admin/users/${item.id}`}
                    className="text-[10px] underline underline-offset-4"
                  >
                    detail
                  </Link>
                </td>
                <td className="p-2">
                  <Badge variant={item.role === "admin" ? "default" : "secondary"}>
                    {item.role ?? "user"}
                  </Badge>
                </td>
                <td className="p-2">
                  {item.banned ? (
                    <Badge variant="destructive">banned</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">active</span>
                  )}
                </td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-1">
                    <form action={updateUserRole}>
                      <input type="hidden" name="userId" value={item.id} />
                      <input
                        type="hidden"
                        name="role"
                        value={item.role === "admin" ? "user" : "admin"}
                      />
                      <Button size="sm" variant="outline" type="submit">
                        {item.role === "admin" ? "Demote" : "Make admin"}
                      </Button>
                    </form>
                    <form action={updateUserBan}>
                      <input type="hidden" name="userId" value={item.id} />
                      <input
                        type="hidden"
                        name="banned"
                        value={item.banned ? "false" : "true"}
                      />
                      <Button
                        size="sm"
                        variant={item.banned ? "outline" : "destructive"}
                        type="submit"
                      >
                        {item.banned ? "Unban" : "Ban"}
                      </Button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
