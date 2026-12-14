"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function AccountMenu() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return null;

  if (!session) {
    return (
      <Button
        size="sm"
        variant="ghost"
        nativeButton={false}
        render={<Link href="/sign-in" />}
      >
        Sign in
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        size="sm"
        variant="ghost"
        nativeButton={false}
        className="hidden max-w-40 truncate sm:inline-flex"
        render={<Link href="/account" />}
      >
        {session.user.name}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={async () => {
          await authClient.signOut();
          router.refresh();
        }}
      >
        Sign out
      </Button>
    </div>
  );
}
