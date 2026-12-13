import { readFileSync } from "node:fs";

import { getTableName } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";

import {
  collection,
  collectionItem,
  design,
  favorite,
  preset,
  report,
} from "@/db/schema";

const TABLES = [design, collection, collectionItem, favorite, preset, report];

describe("database schema", () => {
  it("declares the release 1.0 tables", () => {
    expect(TABLES.map(getTableName)).toEqual([
      "design",
      "collection",
      "collection_item",
      "favorite",
      "preset",
      "report",
    ]);
  });

  it("keeps ownership columns and gallery indexes", () => {
    expect(design.userId.name).toBe("user_id");
    expect(design.visibility.name).toBe("visibility");
    expect(collection.userId.name).toBe("user_id");
    expect(preset.ownerId.name).toBe("owner_id");

    const designConfig = getTableConfig(design);
    expect(designConfig.indexes.map((item) => item.config.name)).toEqual([
      "design_user_created_idx",
      "design_visibility_created_idx",
    ]);
  });

  it("keeps the unique pairs", () => {
    expect(
      getTableConfig(favorite).indexes.map((item) => item.config.name),
    ).toContain("favorite_pair_idx");
    expect(
      getTableConfig(collectionItem).indexes.map((item) => item.config.name),
    ).toContain("collection_item_pair_idx");
  });

  it("ships a committed migration for every table", () => {
    const sql = readFileSync(
      "src/db/migrations/0000_reflective_annihilus.sql",
      "utf8",
    );
    for (const table of TABLES.map(getTableName)) {
      expect(sql).toContain(`CREATE TABLE "${table}"`);
    }
    expect(sql).toContain('FOREIGN KEY ("design_id") REFERENCES "public"."design"("id")');
  });
});
