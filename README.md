# FORMASICPNS

Next.js 16 app: CASN 2026 formasi explorer (data SSCASN BKN), SKD cheatsheet reader (`/belajar`) and SKD tryout (`/tes`). Data lives in PostgreSQL (Supabase in production).

## Local development

```bash
pnpm install
cp .env.example .env.local   # set DATABASE_URL (and NEXT_PUBLIC_GA_ID if wanted)
pnpm dev
```

## Database

- Schema: `sql/postgres/schema.sql` (idempotent).
- `pnpm db:migrate` creates the schema and copies `formasi`, `formasi_pendidikan`, `formasi_meta` and `soal` from the local MySQL `cpns` database into `DATABASE_URL`. It truncates the target tables first, including tryout sessions.
- `sql/mysql/` holds the original MySQL scripts.

```bash
DATABASE_URL="postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres" pnpm db:migrate
```

## Deploy (Vercel + Supabase)

1. Supabase: create a project, run `pnpm db:migrate` against its connection string.
2. Vercel: import the GitHub repo, then add environment variables (Production + Preview):
   - `DATABASE_URL`: Supabase **Transaction pooler** connection string (port 6543). Not needed if the Supabase integration already set `POSTGRES_URL` or `DATABASE_POSTGRES_URL`.
   - `NEXT_PUBLIC_GA_ID`: GA4 Measurement ID (optional).
3. Every push to `main` redeploys automatically.

`DATABASE_URL` must be set before the first build, because the home page reads statistics at build time.
