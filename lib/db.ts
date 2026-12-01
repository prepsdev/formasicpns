import postgres from "postgres";

const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

// DATABASE_URL, or (DATABASE_)POSTGRES_URL from the Supabase–Vercel integration. postgres.js forwards
// unknown query params to the server, so drop the integration's `supa` marker.
function connectionString() {
  const raw = process.env.DATABASE_URL || process.env.DATABASE_POSTGRES_URL || process.env.POSTGRES_URL;
  if (!raw) return "postgres://localhost:5432/cpns";
  const url = new URL(raw);
  url.searchParams.delete("supa");
  return url.toString();
}

// prepare: false is required by Supabase's transaction pooler (port 6543).
export const sql =
  globalForDb.sql ??
  postgres(connectionString(), {
    prepare: false,
    max: Number(process.env.DB_POOL_MAX ?? 5),
    idle_timeout: 20,
  });

if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
