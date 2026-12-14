import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { AccountSettings } from "@/features/auth/account-settings";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AccountPage() {
  const session = await requireUser();

  return (
    <div className="mx-auto w-full max-w-xl space-y-4 px-4 py-16">
      <h1 className="font-heading text-2xl font-bold tracking-tight">
        Your account
      </h1>
      <div className="space-y-2 rounded-xl border bg-card p-4 text-sm">
        <p>
          <span className="text-muted-foreground">Email: </span>
          {session.user.email}
        </p>
        <p>
          <span className="text-muted-foreground">Name: </span>
          {session.user.name}
        </p>
        <p className="flex items-center gap-2">
          <span className="text-muted-foreground">Email status: </span>
          {session.user.emailVerified ? (
            <Badge variant="secondary">verified</Badge>
          ) : (
            <Badge variant="outline">not verified</Badge>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          <Link href="/account/designs" className="underline underline-offset-4">
            My saved designs
          </Link>{" "}
          ·{" "}
          <Link
            href="/account/collections"
            className="underline underline-offset-4"
          >
            Collections
          </Link>
        </p>
      </div>
      <div className="rounded-xl border bg-card p-4">
        <AccountSettings name={session.user.name} email={session.user.email} />
      </div>
    </div>
  );
}
