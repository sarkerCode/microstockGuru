import { existsSync, readFileSync } from "node:fs";

import { neon } from "@neondatabase/serverless";
import { afterAll, describe, expect, it } from "vitest";

/**
 * Runs against a real database only when DATABASE_URL is available
 * (locally from .env.local); it skips in CI.
 */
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
const id = `test-${Date.now()}`;
const action = `test.delete-account.${id}`;
const sql = url ? neon(url) : null;

describe.skipIf(!url)("account deletion (integration)", () => {
  afterAll(async () => {
    if (!sql) return;
    await sql`delete from audit_log where action = ${action}`;
    await sql`delete from "user" where id = ${id}`;
  });

  it("cascades personal data and anonymizes the audit trail", async () => {
    if (!sql) return;

    await sql`insert into "user" (id, name, email, email_verified) values (${id}, 'Deletion Test', ${`${id}@example.test`}, true)`;
    const designs = await sql`
      insert into design (user_id, studio, title, recipe, recipe_version, engine_version)
      values (${id}, 'pattern', 'To delete', '{}'::jsonb, 1, 'test')
      returning id
    `;
    const designId = designs[0].id as string;
    await sql`insert into favorite (user_id, design_id) values (${id}, ${designId})`;
    await sql`insert into collection (user_id, name) values (${id}, 'Mine')`;
    await sql`insert into audit_log (actor_id, action) values (${id}, ${action})`;

    await sql`delete from "user" where id = ${id}`;

    expect(await sql`select id from design where user_id = ${id}`).toEqual([]);
    expect(await sql`select id from favorite where user_id = ${id}`).toEqual([]);
    expect(await sql`select id from collection where user_id = ${id}`).toEqual([]);

    const audit = await sql`select actor_id from audit_log where action = ${action}`;
    expect(audit).toHaveLength(1);
    expect(audit[0].actor_id).toBeNull();
  });
});
