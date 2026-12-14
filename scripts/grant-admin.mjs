// First-admin seed. The email is supplied at runtime and never committed.
// Usage: node --env-file=.env.local scripts/grant-admin.mjs <email>

import { neon } from "@neondatabase/serverless";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/grant-admin.mjs <email>");
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Pass --env-file=.env.local.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const rows = await sql`
  update "user" set role = 'admin' where lower(email) = ${email} returning id, email
`;

if (rows.length === 0) {
  console.error(`No user with email ${email}. Sign up first, then run this again.`);
  process.exit(1);
}

console.log(`Granted admin to ${rows[0].email}.`);
