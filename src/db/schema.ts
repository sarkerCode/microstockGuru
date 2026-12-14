import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import type {
  CalendarCategory,
  CalendarRegion,
  DateRule,
} from "@/engine/calendar/types";

import { user } from "./auth-schema";

export * from "./auth-schema";

export type DesignVisibility = "private" | "unlisted" | "public";
export type ModerationStatus = "pending" | "approved" | "rejected" | "removed";
export type ReportStatus = "open" | "reviewing" | "actioned" | "dismissed";

export const design = pgTable(
  "design",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    studio: text("studio").notNull(),
    title: text("title").notNull(),
    recipe: jsonb("recipe").notNull(),
    recipeVersion: integer("recipe_version").notNull(),
    engineVersion: text("engine_version").notNull(),
    visibility: text("visibility")
      .$type<DesignVisibility>()
      .notNull()
      .default("private"),
    moderationStatus: text("moderation_status")
      .$type<ModerationStatus>()
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("design_user_created_idx").on(table.userId, table.createdAt),
    index("design_visibility_created_idx").on(
      table.visibility,
      table.createdAt,
      table.id,
    ),
  ],
);

export const collection = pgTable(
  "collection",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("collection_user_idx").on(table.userId)],
);

export const collectionItem = pgTable(
  "collection_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    collectionId: uuid("collection_id")
      .notNull()
      .references(() => collection.id, { onDelete: "cascade" }),
    designId: uuid("design_id")
      .notNull()
      .references(() => design.id, { onDelete: "cascade" }),
    addedAt: timestamp("added_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("collection_item_pair_idx").on(
      table.collectionId,
      table.designId,
    ),
    index("collection_item_design_idx").on(table.designId),
  ],
);

export const favorite = pgTable(
  "favorite",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    designId: uuid("design_id")
      .notNull()
      .references(() => design.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("favorite_pair_idx").on(table.userId, table.designId),
    index("favorite_design_idx").on(table.designId),
  ],
);

export const preset = pgTable(
  "preset",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: text("owner_id").references(() => user.id, {
      onDelete: "cascade",
    }),
    studio: text("studio").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    recipe: jsonb("recipe").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("preset_owner_idx").on(table.ownerId)],
);

export const report = pgTable(
  "report",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: text("reporter_id").references(() => user.id, {
      onDelete: "set null",
    }),
    designId: uuid("design_id")
      .notNull()
      .references(() => design.id, { onDelete: "cascade" }),
    reason: text("reason").notNull(),
    status: text("status")
      .$type<ReportStatus>()
      .notNull()
      .default("open"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("report_design_idx").on(table.designId),
    index("report_status_created_idx").on(table.status, table.createdAt),
  ],
);

/** Admin overrides for the seeded calendar events (M11). */
export const calendarEvent = pgTable("calendar_event", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").$type<CalendarCategory>().notNull(),
  regions: jsonb("regions").$type<CalendarRegion[]>().notNull(),
  rule: jsonb("rule").$type<DateRule>().notNull(),
  sourceUrl: text("source_url").notNull(),
  lastVerified: text("last_verified").notNull(),
  keywords: jsonb("keywords").$type<string[]>().notNull(),
  hidden: boolean("hidden").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
