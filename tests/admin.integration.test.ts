import { existsSync, readFileSync } from "node:fs";

import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { changeUserBan, changeUserRole } from "@/lib/admin";

/** Runs against a real database only when DATABASE_URL is available. */
function localDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!existsSync(".env.local")) return undefined;
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^DATABASE_URL=(.*)$/);
    if (match) return match[1].trim().replace(/^(['"])(.*)\1$/, "$2");
  }
  return undefined;
}

const url = localDatabaseUrl();
if (url) process.env.DATABASE_URL = url;

const stamp = Date.now();
const actor = `admin-test-${stamp}`;
const target = `target-test-${stamp}`;
const bystander = `bystander-test-${stamp}`;
const ids = [actor, target, bystander];

describe.skipIf(!url)("admin changes (integration)", () => {
  afterAll(async () => {
    if (!url) return;
    const { getDb } = await import("@/db");
    const { auditLog, user } = await import("@/db/schema");
    const db = getDb();
    await db.delete(auditLog).where(inArray(auditLog.targetId, ids));
    await db.delete(auditLog).where(inArray(auditLog.actorId, ids));
    await db.delete(user).where(inArray(user.id, ids));
  });

  it("audits role changes and protects the last admin", async () => {
    const { getDb } = await import("@/db");
    const { auditLog, user } = await import("@/db/schema");
    const db = getDb();

    await db.insert(user).values([
      { id: actor, name: "Actor Admin", email: `${actor}@example.test`, role: "admin" },
      { id: target, name: "Target User", email: `${target}@example.test`, role: "user" },
      { id: bystander, name: "Bystander", email: `${bystander}@example.test`, role: "user" },
    ]);

    expect(await changeUserRole(db, actor, target, "admin")).toEqual({ ok: true });
    const audits = await db
      .select({ action: auditLog.action, meta: auditLog.meta })
      .from(auditLog)
      .where(eq(auditLog.targetId, target));
    expect(audits.some((row) => row.action === "user.role")).toBe(true);

    // Two admins exist: the actor can step down.
    expect(await changeUserRole(db, actor, actor, "user")).toEqual({ ok: true });

    // Target is now the last admin: demotion and ban are refused.
    const demote = await changeUserRole(db, target, target, "user");
    expect(demote.ok).toBe(false);
    if (!demote.ok) expect(demote.error).toMatch(/last admin/i);

    const ban = await changeUserBan(db, target, target, true);
    expect(ban.ok).toBe(false);
  });

  it("refuses role changes from a non-admin actor", async () => {
    const { getDb } = await import("@/db");
    const { user } = await import("@/db/schema");
    const db = getDb();

    // `actor` was demoted to "user" in the previous test.
    const attempt = await changeUserRole(db, actor, bystander, "admin");
    expect(attempt).toEqual({ ok: false, error: "Forbidden" });

    const [row] = await db
      .select({ role: user.role })
      .from(user)
      .where(eq(user.id, bystander));
    expect(row.role).toBe("user");
  });

  it("reports stats", async () => {
    const { getDb } = await import("@/db");
    const { adminStats } = await import("@/lib/admin");

    const stats = await adminStats(getDb());
    expect(stats.users).toBeGreaterThanOrEqual(1);
    expect(stats.designs).toBeGreaterThanOrEqual(0);
    expect(stats.publicDesigns).toBeGreaterThanOrEqual(0);
    expect(stats.openReports).toBeGreaterThanOrEqual(0);
  });

  it("revokes sessions when a user is banned", async () => {
    const { getDb } = await import("@/db");
    const { session, user } = await import("@/db/schema");
    const db = getDb();

    await db.insert(session).values({
      id: `session-${stamp}`,
      token: `token-${stamp}`,
      userId: bystander,
      expiresAt: new Date(Date.now() + 86_400_000),
    });

    // `target` is the remaining admin at this point.
    expect(await changeUserBan(db, target, bystander, true)).toEqual({ ok: true });
    const remaining = await db
      .select({ id: session.id })
      .from(session)
      .where(eq(session.userId, bystander));
    expect(remaining).toEqual([]);

    const [row] = await db
      .select({ banned: user.banned })
      .from(user)
      .where(eq(user.id, bystander));
    expect(row.banned).toBe(true);

    expect(await changeUserBan(db, target, bystander, false)).toEqual({ ok: true });
  });
});
