import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { isAdmin } from "@/lib/access";
import { getAuth } from "@/lib/auth";

/** Real session check. The proxy only does an optimistic cookie check. */
export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

export async function requireVerifiedUser() {
  const session = await requireUser();
  if (!session.user.emailVerified) {
    throw new Error("Verify your email before publishing");
  }
  return session;
}

/** Null means signed in but forbidden; the caller renders the 403 view. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return isAdmin(session.user.role) ? session : null;
}
