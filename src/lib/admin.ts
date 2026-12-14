import { count, eq } from "drizzle-orm";
import type { NeonDatabase } from "drizzle-orm/neon-serverless";

import { auditLog, session, user } from "@/db/schema";
import * as schema from "@/db/schema";
import { roleChangeBlocked } from "@/lib/access";

type Db = NeonDatabase<typeof schema>;

export type AdminChangeResult = { ok: true } | { ok: false; error: string };

async function adminCount(db: Db): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(user)
    .where(eq(user.role, "admin"));
  return Number(row?.value ?? 0);
}

/** Defense in depth: the caller's role is re-read from the database. */
async function actorIsAdmin(db: Db, actorId: string): Promise<boolean> {
  const [actor] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, actorId))
    .limit(1);
  return actor?.role === "admin";
}

/**
 * Role changes come from a server action that reads the actor from the
 * session; `actorId` is never taken from client input.
 */
export async function changeUserRole(
  db: Db,
  actorId: string,
  targetId: string,
  nextRole: "user" | "admin",
): Promise<AdminChangeResult> {
  if (!(await actorIsAdmin(db, actorId))) {
    return { ok: false, error: "Forbidden" };
  }

  const [target] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.id, targetId))
    .limit(1);
  if (!target) return { ok: false, error: "User not found" };

  const blocked = roleChangeBlocked(await adminCount(db), target.role, nextRole);
  if (blocked) return { ok: false, error: blocked };

  await db.transaction(async (tx) => {
    await tx.update(user).set({ role: nextRole }).where(eq(user.id, targetId));
    await tx.insert(auditLog).values({
      actorId,
      action: "user.role",
      targetType: "user",
      targetId,
      meta: { from: target.role, to: nextRole },
    });
  });

  return { ok: true };
}

/** Banning also revokes every session of the target (PLAN 8.3). */
export async function changeUserBan(
  db: Db,
  actorId: string,
  targetId: string,
  banned: boolean,
): Promise<AdminChangeResult> {
  if (!(await actorIsAdmin(db, actorId))) {
    return { ok: false, error: "Forbidden" };
  }

  const [target] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.id, targetId))
    .limit(1);
  if (!target) return { ok: false, error: "User not found" };

  if (banned) {
    const blocked = roleChangeBlocked(await adminCount(db), target.role, "user");
    if (blocked) return { ok: false, error: blocked };
  }

  await db.transaction(async (tx) => {
    await tx.update(user).set({ banned }).where(eq(user.id, targetId));
    if (banned) {
      await tx.delete(session).where(eq(session.userId, targetId));
    }
    await tx.insert(auditLog).values({
      actorId,
      action: banned ? "user.ban" : "user.unban",
      targetType: "user",
      targetId,
    });
  });

  return { ok: true };
}
