import { existsSync, readFileSync } from "node:fs";

import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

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
const adminId = `admin-test-${stamp}`;
const targetId = `target-test-${stamp}`;
const victimId = `victim-test-${stamp}`;
const ids = [adminId, targetId, victimId];

/**
 * These tests keep their own admin alive, so they never depend on the global
 * admin count (other integration files run in parallel). The last-admin rule
 * itself is covered by the pure tests in tests/access.test.ts.
 */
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

  it("changes roles and writes an audit row", async () => {
    const { getDb } = await import("@/db");
    const { auditLog, user } = await import("@/db/schema");
    const { changeUserRole } = await import("@/lib/admin");
    const db = getDb();

    await db.insert(user).values([
      { id: adminId, name: "Actor Admin", email: `${adminId}@example.test`, role: "admin" },
      { id: targetId, name: "Target User", email: `${targetId}@example.test`, role: "user" },
    ]);

    expect(await changeUserRole(db, adminId, targetId, "admin")).toEqual({
      ok: true,
    });
    let [target] = await db
      .select({ role: user.role })
      .from(user)
      .where(eq(user.id, targetId));
    expect(target.role).toBe("admin");

    const audits = await db
      .select({ action: auditLog.action })
      .from(auditLog)
      .where(eq(auditLog.targetId, targetId));
    expect(audits.some((row) => row.action === "user.role")).toBe(true);

    // One admin (the actor) remains, so demoting the target is allowed.
    expect(await changeUserRole(db, adminId, targetId, "user")).toEqual({
      ok: true,
    });
    [target] = await db
      .select({ role: user.role })
      .from(user)
      .where(eq(user.id, targetId));
    expect(target.role).toBe("user");
  }, 30_000);

  it("refuses role changes from a non-admin actor", async () => {
    const { getDb } = await import("@/db");
    const { user } = await import("@/db/schema");
    const { changeUserRole } = await import("@/lib/admin");
    const db = getDb();

    const attempt = await changeUserRole(db, targetId, victimId, "admin");
    expect(attempt).toEqual({ ok: false, error: "Forbidden" });

    const [victim] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, victimId));
    expect(victim).toBeUndefined();
  }, 30_000);

  it("revokes sessions when a user is banned", async () => {
    const { getDb } = await import("@/db");
    const { session, user } = await import("@/db/schema");
    const { changeUserBan } = await import("@/lib/admin");
    const db = getDb();

    await db.insert(user).values({
      id: victimId,
      name: "Victim",
      email: `${victimId}@example.test`,
      role: "user",
    });
    await db.insert(session).values({
      id: `session-${stamp}`,
      token: `token-${stamp}`,
      userId: victimId,
      expiresAt: new Date(Date.now() + 86_400_000),
    });

    expect(await changeUserBan(db, adminId, victimId, true)).toEqual({
      ok: true,
    });
    const remaining = await db
      .select({ id: session.id })
      .from(session)
      .where(eq(session.userId, victimId));
    expect(remaining).toEqual([]);

    const [victim] = await db
      .select({ banned: user.banned })
      .from(user)
      .where(eq(user.id, victimId));
    expect(victim.banned).toBe(true);

    expect(await changeUserBan(db, adminId, victimId, false)).toEqual({
      ok: true,
    });
  }, 30_000);

  it("reports stats", async () => {
    const { getDb } = await import("@/db");
    const { adminStats } = await import("@/lib/admin");

    const stats = await adminStats(getDb());
    expect(stats.users).toBeGreaterThanOrEqual(1);
    expect(stats.designs).toBeGreaterThanOrEqual(0);
    expect(stats.publicDesigns).toBeGreaterThanOrEqual(0);
    expect(stats.openReports).toBeGreaterThanOrEqual(0);
  });
});
