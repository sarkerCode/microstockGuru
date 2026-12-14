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
const adminId = `mod-admin-${stamp}`;
const authorId = `mod-author-${stamp}`;
const userIds = [adminId, authorId];
let designId = "";

describe.skipIf(!url)("moderation (integration)", () => {
  afterAll(async () => {
    if (!url) return;
    const { getDb } = await import("@/db");
    const { auditLog, user } = await import("@/db/schema");
    const db = getDb();
    if (designId) await db.delete(auditLog).where(eq(auditLog.targetId, designId));
    await db.delete(auditLog).where(inArray(auditLog.actorId, userIds));
    await db.delete(user).where(inArray(user.id, userIds));
  });

  it("hides, restores and removes designs with audit rows", async () => {
    const { getDb } = await import("@/db");
    const { auditLog, design, report, user } = await import("@/db/schema");
    const { DEFAULT_RECIPE } = await import("@/recipe/schema");
    const { moderateDesign } = await import("@/lib/admin");
    const db = getDb();

    await db.insert(user).values([
      { id: adminId, name: "Mod Admin", email: `${adminId}@example.test`, role: "admin" },
      { id: authorId, name: "Author", email: `${authorId}@example.test`, role: "user" },
    ]);
    const [row] = await db
      .insert(design)
      .values({
        userId: authorId,
        studio: "pattern",
        title: "Reported design",
        recipe: DEFAULT_RECIPE,
        recipeVersion: 1,
        engineVersion: "forge",
        visibility: "public",
      })
      .returning({ id: design.id });
    designId = row.id;
    await db.insert(report).values({
      reporterId: authorId,
      designId,
      reason: "Test report",
    });

    // Non-admins cannot moderate.
    expect(await moderateDesign(db, authorId, designId, "hide")).toEqual({
      ok: false,
      error: "Forbidden",
    });

    expect(await moderateDesign(db, adminId, designId, "hide")).toEqual({ ok: true });
    let [current] = await db
      .select({ status: design.moderationStatus })
      .from(design)
      .where(eq(design.id, designId));
    expect(current.status).toBe("rejected");
    let [reportRow] = await db
      .select({ status: report.status })
      .from(report)
      .where(eq(report.designId, designId));
    expect(reportRow.status).toBe("actioned");

    expect(await moderateDesign(db, adminId, designId, "restore")).toEqual({ ok: true });
    [current] = await db
      .select({ status: design.moderationStatus })
      .from(design)
      .where(eq(design.id, designId));
    expect(current.status).toBe("approved");
    [reportRow] = await db
      .select({ status: report.status })
      .from(report)
      .where(eq(report.designId, designId));
    expect(reportRow.status).toBe("dismissed");

    expect(await moderateDesign(db, adminId, designId, "remove")).toEqual({ ok: true });
    expect(
      await db.select({ id: design.id }).from(design).where(eq(design.id, designId)),
    ).toEqual([]);

    const audit = await db
      .select({ action: auditLog.action })
      .from(auditLog)
      .where(eq(auditLog.targetId, designId));
    expect(audit.map((entry) => entry.action).sort()).toEqual([
      "design.hide",
      "design.remove",
      "design.restore",
    ]);
  }, 30_000);
});
