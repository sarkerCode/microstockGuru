"use server";

import { revalidatePath } from "next/cache";

import { and, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { collection, collectionItem, report } from "@/db/schema";
import {
  canView,
  createDesign,
  deleteDesign,
  getDesign,
  toggleFavorite,
  type DesignInput,
} from "@/lib/designs";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";
import { verifyTurnstile } from "@/lib/turnstile";

const SAVE_RULE = { limit: 20, windowMs: 60_000 };

export async function saveDesign(input: DesignInput) {
  const session = await requireUser();
  const limited = await rateLimit(`save:${session.user.id}`, SAVE_RULE);
  if (!limited.success) {
    return { ok: false as const, error: "Too many saves. Wait a minute." };
  }

  const result = await createDesign(getDb(), session.user.id, input);
  if (result.ok) {
    revalidatePath("/gallery");
    revalidatePath("/account/designs");
  }
  return result;
}

export async function deleteDesignAction(id: string): Promise<void> {
  const session = await requireUser();
  const deleted = await deleteDesign(getDb(), session.user.id, id);
  if (deleted) {
    revalidatePath("/gallery");
    revalidatePath("/account/designs");
  }
}

export async function toggleFavoriteAction(designId: string): Promise<boolean> {
  const session = await requireUser();
  const favorited = await toggleFavorite(getDb(), session.user.id, designId);
  revalidatePath("/gallery");
  revalidatePath("/account/designs");
  return favorited;
}

export async function reportDesignAction(
  designId: string,
  reason: string,
  turnstileToken?: string | null,
): Promise<{ ok: boolean; error?: string }> {
  const session = await requireUser();
  const limited = await rateLimit(`report:${session.user.id}`, {
    limit: 5,
    windowMs: 10 * 60_000,
  });
  if (!limited.success) {
    return { ok: false, error: "Too many reports. Wait a few minutes." };
  }

  const trimmed = reason.trim();
  if (trimmed.length < 3 || trimmed.length > 500) {
    return { ok: false, error: "Describe the problem in 3-500 characters." };
  }

  const check = await verifyTurnstile(turnstileToken);
  if (!check.ok) return { ok: false, error: check.error };

  const db = getDb();
  const row = await getDesign(db, designId);
  if (!row || !canView(row, session.user.id)) {
    return { ok: false, error: "Design not found." };
  }

  await db.insert(report).values({
    reporterId: session.user.id,
    designId,
    reason: trimmed,
  });
  return { ok: true };
}

export async function createCollectionAction(
  name: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await requireUser();
  const trimmed = name.trim().slice(0, 80);
  if (!trimmed) return { ok: false, error: "Give the collection a name." };

  await getDb()
    .insert(collection)
    .values({ userId: session.user.id, name: trimmed });
  revalidatePath("/account/collections");
  return { ok: true };
}

export async function deleteCollectionAction(id: string): Promise<void> {
  const session = await requireUser();
  await getDb()
    .delete(collection)
    .where(and(eq(collection.id, id), eq(collection.userId, session.user.id)));
  revalidatePath("/account/collections");
}

export async function addDesignToCollectionAction(
  collectionId: string,
  designId: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await requireUser();
  const db = getDb();

  const [owned] = await db
    .select({ id: collection.id })
    .from(collection)
    .where(
      and(eq(collection.id, collectionId), eq(collection.userId, session.user.id)),
    )
    .limit(1);
  if (!owned) return { ok: false, error: "Collection not found." };

  const row = await getDesign(db, designId);
  if (!row || !canView(row, session.user.id)) {
    return { ok: false, error: "Design not found." };
  }

  await db
    .insert(collectionItem)
    .values({ collectionId, designId })
    .onConflictDoNothing();
  revalidatePath("/account/collections");
  return { ok: true };
}
