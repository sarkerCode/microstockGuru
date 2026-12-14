"use server";

import { revalidatePath } from "next/cache";

import { getDb } from "@/db";
import { changeUserBan, changeUserRole, moderateDesign, type ModerationAction } from "@/lib/admin";
import { requireAdmin } from "@/lib/session";

async function actorId(): Promise<string | null> {
  const session = await requireAdmin();
  return session ? session.user.id : null;
}

export async function updateUserRole(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const targetId = String(formData.get("userId") ?? "");
  const role = formData.get("role") === "admin" ? "admin" : "user";
  if (!targetId) throw new Error("Missing user");

  await changeUserRole(getDb(), actor, targetId, role);
  revalidatePath("/admin");
}

export async function updateUserBan(formData: FormData): Promise<void> {  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const targetId = String(formData.get("userId") ?? "");
  const banned = formData.get("banned") === "true";
  if (!targetId) throw new Error("Missing user");

  await changeUserBan(getDb(), actor, targetId, banned);
  revalidatePath("/admin");
}

export async function moderateDesignAction(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const designId = String(formData.get("designId") ?? "");
  const action = String(formData.get("action") ?? "");
  if (!designId || !["hide", "restore", "remove"].includes(action)) {
    throw new Error("Invalid moderation request");
  }

  await moderateDesign(getDb(), actor, designId, action as ModerationAction);
  revalidatePath("/admin/moderation");
  revalidatePath("/gallery");
}
