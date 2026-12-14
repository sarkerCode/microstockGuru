import type { Metadata } from "next";

import { Forbidden } from "@/components/forbidden";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AdminPage() {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-16">
      <h1 className="font-heading text-2xl font-bold tracking-tight">Admin</h1>
      <p className="text-sm text-muted-foreground">
        Signed in as {session.user.email}. User management arrives with G10.
      </p>
    </div>
  );
}
