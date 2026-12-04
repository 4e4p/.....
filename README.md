# GameNest AI Admin — isolated test project

This repository is separate from the production GameNest admin. It is a test build.

## Run locally

1. Install Node.js 20+.
2. Install the Vercel CLI: `npm i -g vercel`.
3. Run `vercel dev`.
4. Open the local URL shown by Vercel.

Without environment variables, the dashboard runs in **local demo mode**. Demo changes stay in that browser's local storage and are not sent to the live store.

## Enable real admin login, database and AI

Set these environment variables in Vercel Project Settings → Environment Variables:

- `ADMIN_PASSWORD` — password for the admin sign-in.
- `SESSION_SECRET` — long random secret used to sign admin sessions.
- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role key. Server-side only; never expose it in frontend code.
- `OPENAI_API_KEY` — API key for the assistant.
- `OPENAI_MODEL` — optional; defaults to `gpt-4o-mini`.
- `OPENAI_BASE_URL` — optional OpenAI-compatible endpoint; defaults to OpenAI.

Then run the SQL in `supabase-schema.sql` in the Supabase SQL Editor. Add/import your test products and orders into the two tables.

## What's functional

- Product list, search, add, edit price/stock/status, and delete.
- Order list, search, and status updates.
- Dashboard metrics derived from the current product/order data.
- AI chat through the configured OpenAI-compatible API, with database context when Supabase is connected.
- Local demo mode with browser-persisted sample data when no backend credentials are configured.
- Responsive navigation, settings, session handling, and clear connection status.

## Important integration boundary

This test project does **not** automatically connect to the production GameNest website or production database. It only reads/writes the Supabase project configured for this test deployment. To make changes appear on the live shop, the shop itself must intentionally use the same database/API or receive a separately built integration. No production repository or data is changed by this test build.