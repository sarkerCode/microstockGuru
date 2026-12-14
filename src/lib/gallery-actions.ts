"use server";

import { revalidatePath } from "next/cache";

import { getDb } from "@/db";
import { createDesign, deleteDesign, type DesignInput } from "@/lib/designs";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";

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

export async function deleteDesignAction(id: string) {
  const session = await requireUser();
  const deleted = await deleteDesign(getDb(), session.user.id, id);
  if (deleted) {
    revalidatePath("/gallery");
    revalidatePath("/account/designs");
  }
  return deleted;
}
