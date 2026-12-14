import { count, eq } from "drizzle-orm";
import type { NeonDatabase } from "drizzle-orm/neon-serverless";

import { auditLog, design, report, session, user } from "@/db/schema";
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

export type ModerationAction = "hide" | "restore" | "remove";

/** Hide, restore or remove a design and close its reports. Audited. */
export async function moderateDesign(
  db: Db,
  actorId: string,
  designId: string,
  action: ModerationAction,
): Promise<AdminChangeResult> {
  if (!(await actorIsAdmin(db, actorId))) {
    return { ok: false, error: "Forbidden" };
  }

  const [target] = await db
    .select({ id: design.id })
    .from(design)
    .where(eq(design.id, designId))
    .limit(1);
  if (!target) return { ok: false, error: "Design not found" };

  await db.transaction(async (tx) => {
    if (action === "remove") {
      await tx.delete(design).where(eq(design.id, designId));
    } else {
      await tx
        .update(design)
        .set({ moderationStatus: action === "hide" ? "rejected" : "approved" })
        .where(eq(design.id, designId));
      await tx
        .update(report)
        .set({ status: action === "restore" ? "dismissed" : "actioned" })
        .where(eq(report.designId, designId));
    }
    await tx.insert(auditLog).values({
      actorId,
      action: `design.${action}`,
      targetType: "design",
      targetId: designId,
    });
  });

  return { ok: true };
}

export type AdminStats = {
  users: number;
  designs: number;
  publicDesigns: number;
  openReports: number;
};

export async function adminStats(db: Db): Promise<AdminStats> {
  const [[users], [designs], [publicDesigns], [openReports]] = await Promise.all([
    db.select({ value: count() }).from(user),
    db.select({ value: count() }).from(design),
    db
      .select({ value: count() })
      .from(design)
      .where(eq(design.visibility, "public")),
    db.select({ value: count() }).from(report).where(eq(report.status, "open")),
  ]);

  return {
    users: Number(users?.value ?? 0),
    designs: Number(designs?.value ?? 0),
    publicDesigns: Number(publicDesigns?.value ?? 0),
    openReports: Number(openReports?.value ?? 0),
  };
}
