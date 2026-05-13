import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

export const db: Pool =
  global.__pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL?.includes("supabase") ? { rejectUnauthorized: false } : undefined,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") global.__pgPool = db;

/** Convert `?` placeholders to Postgres `$1, $2, ...` form. */
function toPg(sql: string): string {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

export async function query<T = unknown>(sql: string, params: unknown[] = []): Promise<T[]> {
  const res = await db.query(toPg(sql), params);
  return res.rows as T[];
}

export async function one<T = unknown>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function exec(sql: string, params: unknown[] = []): Promise<{ insertId: number; rowCount: number }> {
  const needsReturning = /^\s*insert/i.test(sql) && !/returning/i.test(sql);
  const finalSql = needsReturning ? `${sql.replace(/;?\s*$/, "")} RETURNING id` : sql;
  const res = await db.query(toPg(finalSql), params);
  const insertId = (res.rows?.[0] as { id?: number } | undefined)?.id ?? 0;
  return { insertId, rowCount: res.rowCount ?? 0 };
}
