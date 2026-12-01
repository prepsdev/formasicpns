import postgres from "postgres";

const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

// prepare: false is required by Supabase's transaction pooler (port 6543).
export const sql =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL ?? "postgres://localhost:5432/cpns", {
    prepare: false,
    max: Number(process.env.DB_POOL_MAX ?? 5),
    idle_timeout: 20,
  });

if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
