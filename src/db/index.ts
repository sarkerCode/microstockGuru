import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";

import * as schema from "./schema";

type Db = NeonDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  neonPool?: Pool;
  db?: Db;
};

/**
 * Server-only database client. Uses the transaction-capable Neon Pool driver
 * because multi-table writes (gallery, collections) need transactions.
 */
export function getDb(): Db {
  if (globalForDb.db) return globalForDb.db;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");

  globalForDb.neonPool ??= new Pool({ connectionString: url });
  globalForDb.db = drizzle(globalForDb.neonPool, { schema });
  return globalForDb.db;
}
