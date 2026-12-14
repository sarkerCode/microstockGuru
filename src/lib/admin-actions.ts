"use server";

import { revalidatePath } from "next/cache";

import { and, eq, isNull } from "drizzle-orm";

import { getDb } from "@/db";
import { auditLog, preset } from "@/db/schema";
import {
  changeUserBan,
  changeUserRole,
  moderateDesign,
  type ModerationAction,
} from "@/lib/admin";
import { parsePresetImport } from "@/lib/presets-import";
import {
  deleteCalendarEventOverride,
  parseEventImport,
  setCalendarEventHidden,
  upsertCalendarEvent,
} from "@/lib/calendar-events";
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

export async function importSystemPresets(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const { presets } = parsePresetImport(String(formData.get("json") ?? ""));
  if (presets.length === 0) return;

  const db = getDb();
  await db.transaction(async (tx) => {
    await tx.insert(preset).values(
      presets.map((item) => ({
        ownerId: null,
        studio: item.studio,
        name: item.name,
        category: item.category,
        recipe: item.recipe,
      })),
    );
    await tx.insert(auditLog).values({
      actorId: actor,
      action: "preset.import",
      targetType: "preset",
      meta: { count: presets.length },
    });
  });
  revalidatePath("/admin/presets");
}

export async function deleteSystemPreset(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const id = String(formData.get("presetId") ?? "");
  if (!id) throw new Error("Missing preset");

  const db = getDb();
  await db.transaction(async (tx) => {
    // Only system presets (owner_id null) can be deleted here.
    const rows = await tx
      .delete(preset)
      .where(and(eq(preset.id, id), isNull(preset.ownerId)))
      .returning({ id: preset.id });
    if (rows.length > 0) {
      await tx.insert(auditLog).values({
        actorId: actor,
        action: "preset.delete",
        targetType: "preset",
        targetId: id,
      });
    }
  });
  revalidatePath("/admin/presets");
}

export async function importCalendarEvents(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const { events } = parseEventImport(String(formData.get("json") ?? ""));
  if (events.length === 0) return;

  const db = getDb();
  for (const event of events) await upsertCalendarEvent(db, event);
  await db.insert(auditLog).values({
    actorId: actor,
    action: "calendar.import",
    targetType: "calendar_event",
    meta: { count: events.length },
  });
  revalidatePath("/admin/calendar");
  revalidatePath("/calendar");
}

export async function toggleCalendarEvent(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const id = String(formData.get("eventId") ?? "");
  const hidden = formData.get("hidden") === "true";
  if (!id) throw new Error("Missing event");

  const db = getDb();
  await setCalendarEventHidden(db, id, hidden);
  await db.insert(auditLog).values({
    actorId: actor,
    action: hidden ? "calendar.hide" : "calendar.show",
    targetType: "calendar_event",
    targetId: id,
  });
  revalidatePath("/admin/calendar");
  revalidatePath("/calendar");
}

export async function resetCalendarEvent(formData: FormData): Promise<void> {
  const actor = await actorId();
  if (!actor) throw new Error("Forbidden");

  const id = String(formData.get("eventId") ?? "");
  if (!id) throw new Error("Missing event");

  const db = getDb();
  await deleteCalendarEventOverride(db, id);
  await db.insert(auditLog).values({
    actorId: actor,
    action: "calendar.reset",
    targetType: "calendar_event",
    targetId: id,
  });
  revalidatePath("/admin/calendar");
  revalidatePath("/calendar");
}
