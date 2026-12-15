import "server-only";
import { Pool, type QueryResultRow } from "pg";

const globalForDb = globalThis as unknown as { pool?: Pool };

export const pool =
  globalForDb.pool ??
  new Pool({ connectionString: process.env.DATABASE_URL, max: 15, idleTimeoutMillis: 60_000, keepAlive: true });

// Neon closes idle connections; without a listener that would crash the process.
if (!globalForDb.pool) pool.on("error", (error) => console.error("Postgres idle client error:", error.message));
globalForDb.pool = pool;

export async function query<T extends QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  const { rows } = await pool.query<T>(text, params);
  return rows;
}
