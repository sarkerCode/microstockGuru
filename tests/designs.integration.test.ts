import { existsSync, readFileSync } from "node:fs";

import { inArray } from "drizzle-orm";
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
const owner = `design-owner-${stamp}`;
const other = `design-other-${stamp}`;

describe.skipIf(!url)("design CRUD (integration)", () => {
  afterAll(async () => {
    if (!url) return;
    const { getDb } = await import("@/db");
    const { user } = await import("@/db/schema");
    await getDb().delete(user).where(inArray(user.id, [owner, other]));
  });

  it("creates, updates and deletes with ownership checks", async () => {
    const { getDb } = await import("@/db");
    const { user } = await import("@/db/schema");
    const { DEFAULT_RECIPE } = await import("@/recipe/schema");
    const { canView, createDesign, deleteDesign, getDesign, updateDesign } =
      await import("@/lib/designs");
    const db = getDb();

    await db.insert(user).values([
      { id: owner, name: "Owner", email: `${owner}@example.test` },
      { id: other, name: "Other", email: `${other}@example.test` },
    ]);

    const created = await createDesign(db, owner, {
      title: "  My pattern ",
      recipe: DEFAULT_RECIPE,
      visibility: "private",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const row = await getDesign(db, created.id);
    expect(row?.title).toBe("My pattern");
    expect(row?.userId).toBe(owner);
    if (!row) throw new Error("Design missing");
    expect(canView(row, other)).toBe(false);
    expect(canView(row, owner)).toBe(true);

    // Someone else cannot touch it.
    expect(
      await updateDesign(db, other, created.id, { title: "Hijack" }),
    ).toEqual({ ok: false, error: "Design not found" });
    expect(await deleteDesign(db, other, created.id)).toBe(false);

    // The owner can publish and rename it.
    expect(
      await updateDesign(db, owner, created.id, {
        title: "Renamed",
        visibility: "public",
      }),
    ).toEqual({ ok: true, id: created.id });

    const updated = await getDesign(db, created.id);
    expect(updated?.title).toBe("Renamed");
    expect(updated?.visibility).toBe("public");
    if (updated) expect(canView(updated, null)).toBe(true);

    expect(await deleteDesign(db, owner, created.id)).toBe(true);
    expect(await getDesign(db, created.id)).toBeNull();
  });

  it("rejects invalid recipes before writing", async () => {
    const { getDb } = await import("@/db");
    const { createDesign } = await import("@/lib/designs");

    const result = await createDesign(getDb(), owner, {
      title: "Bad",
      recipe: { nope: true },
    });
    expect(result.ok).toBe(false);
  });
});
