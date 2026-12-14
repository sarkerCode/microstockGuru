import { and, desc, eq, lt, ne, or } from "drizzle-orm";
import type { NeonDatabase } from "drizzle-orm/neon-serverless";

import * as schema from "@/db/schema";
import { design, favorite, type DesignVisibility } from "@/db/schema";
import { recipeSchema, type Recipe } from "@/recipe/schema";

type Db = NeonDatabase<typeof schema>;

/** Recipes are small JSON; refuse anything that could bloat the database. */
export const MAX_RECIPE_BYTES = 100_000;

export type DesignInput = {
  title: string;
  recipe: unknown;
  studio?: string;
  visibility?: DesignVisibility;
};

export type DesignResult =
  | { ok: true; id: string }
  | { ok: false; error: string };

type ValidatedRecipe = {
  recipe: Recipe;
  recipeVersion: number;
  engineVersion: string;
};

export function validateRecipePayload(
  recipe: unknown,
): { ok: true; value: ValidatedRecipe } | { ok: false; error: string } {
  const parsed = recipeSchema.safeParse(recipe);
  if (!parsed.success) return { ok: false, error: "Invalid recipe" };

  const bytes = new TextEncoder().encode(JSON.stringify(parsed.data)).length;
  if (bytes > MAX_RECIPE_BYTES) {
    return { ok: false, error: "Recipe is too large" };
  }

  return {
    ok: true,
    value: {
      recipe: parsed.data,
      recipeVersion: parsed.data.v,
      engineVersion: parsed.data.engine,
    },
  };
}

export function normalizeTitle(title: string): string {
  return title.trim().slice(0, 120) || "Untitled design";
}

export async function createDesign(
  db: Db,
  userId: string,
  input: DesignInput,
): Promise<DesignResult> {
  const validated = validateRecipePayload(input.recipe);
  if (!validated.ok) return { ok: false, error: validated.error };

  const [row] = await db
    .insert(design)
    .values({
      userId,
      studio: input.studio?.slice(0, 40) || "pattern",
      title: normalizeTitle(input.title),
      recipe: validated.value.recipe,
      recipeVersion: validated.value.recipeVersion,
      engineVersion: validated.value.engineVersion,
      visibility: input.visibility ?? "private",
    })
    .returning({ id: design.id });

  return { ok: true, id: row.id };
}

export async function listUserDesigns(db: Db, userId: string, limit = 60) {
  return db
    .select({
      id: design.id,
      title: design.title,
      studio: design.studio,
      visibility: design.visibility,
      recipe: design.recipe,
      createdAt: design.createdAt,
    })
    .from(design)
    .where(eq(design.userId, userId))
    .orderBy(desc(design.createdAt))
    .limit(limit);
}

export async function getDesign(db: Db, id: string) {
  const [row] = await db.select().from(design).where(eq(design.id, id)).limit(1);
  return row ?? null;
}

/** Private designs are owner-only; unlisted ones are visible via their link. */
export function canView(
  row: { visibility: DesignVisibility; userId: string },
  viewerId?: string | null,
): boolean {
  return (
    row.visibility === "public" ||
    row.visibility === "unlisted" ||
    row.userId === viewerId
  );
}

export async function updateDesign(
  db: Db,
  userId: string,
  id: string,
  patch: { title?: string; visibility?: DesignVisibility; recipe?: unknown },
): Promise<DesignResult> {
  const values: Partial<typeof design.$inferInsert> = { updatedAt: new Date() };
  if (patch.title !== undefined) values.title = normalizeTitle(patch.title);
  if (patch.visibility !== undefined) values.visibility = patch.visibility;
  if (patch.recipe !== undefined) {
    const validated = validateRecipePayload(patch.recipe);
    if (!validated.ok) return { ok: false, error: validated.error };
    values.recipe = validated.value.recipe;
    values.recipeVersion = validated.value.recipeVersion;
    values.engineVersion = validated.value.engineVersion;
  }

  const rows = await db
    .update(design)
    .set(values)
    .where(and(eq(design.id, id), eq(design.userId, userId)))
    .returning({ id: design.id });

  return rows.length > 0
    ? { ok: true, id }
    : { ok: false, error: "Design not found" };
}

export async function deleteDesign(
  db: Db,
  userId: string,
  id: string,
): Promise<boolean> {
  const rows = await db
    .delete(design)
    .where(and(eq(design.id, id), eq(design.userId, userId)))
    .returning({ id: design.id });
  return rows.length > 0;
}

export type DesignCursor = { createdAt: Date; id: string };

export function encodeCursor(cursor: DesignCursor): string {
  return `${cursor.createdAt.toISOString()}_${cursor.id}`;
}

export function decodeCursor(value: string | undefined): DesignCursor | null {
  if (!value) return null;
  const separator = value.lastIndexOf("_");
  if (separator <= 0) return null;
  const createdAt = new Date(value.slice(0, separator));
  if (Number.isNaN(createdAt.getTime())) return null;
  return { createdAt, id: value.slice(separator + 1) };
}

/** Public gallery pages, newest first. */export async function listPublicDesigns(
  db: Db,
  cursor: DesignCursor | null,
  limit = 24,
) {
  const publicOnly = and(
    eq(design.visibility, "public"),
    ne(design.moderationStatus, "rejected"),
  );

  return db
    .select({
      id: design.id,
      title: design.title,
      studio: design.studio,
      recipe: design.recipe,
      createdAt: design.createdAt,
    })
    .from(design)
    .where(
      cursor
        ? and(
            publicOnly,
            or(
              lt(design.createdAt, cursor.createdAt),
              and(
                eq(design.createdAt, cursor.createdAt),
                lt(design.id, cursor.id),
              ),
            ),
          )
        : publicOnly,
    )
    .orderBy(desc(design.createdAt), desc(design.id))
    .limit(limit + 1);
}

export async function isFavorited(
  db: Db,
  userId: string,
  designId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: favorite.id })
    .from(favorite)
    .where(and(eq(favorite.userId, userId), eq(favorite.designId, designId)))
    .limit(1);
  return Boolean(row);
}

/** The unique (userId, designId) pair makes this idempotent. */
export async function toggleFavorite(
  db: Db,
  userId: string,
  designId: string,
): Promise<boolean> {
  if (await isFavorited(db, userId, designId)) {
    await db
      .delete(favorite)
      .where(and(eq(favorite.userId, userId), eq(favorite.designId, designId)));
    return false;
  }

  await db.insert(favorite).values({ userId, designId }).onConflictDoNothing();
  return true;
}

export async function listUserFavorites(db: Db, userId: string, limit = 60) {
  return db
    .select({
      id: design.id,
      title: design.title,
      studio: design.studio,
      recipe: design.recipe,
      createdAt: design.createdAt,
    })
    .from(favorite)
    .innerJoin(design, eq(favorite.designId, design.id))
    .where(eq(favorite.userId, userId))
    .orderBy(desc(favorite.createdAt))
    .limit(limit);
}
