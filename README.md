# GameNest Admin Test — FAQ Edition

This is an isolated test repository. It is separate from the production GameNest admin and store.

## FAQ-only experience

The first page is a self-service FAQ library. Visitors can search questions and answers, filter by topic, expand one answer at a time, and mark whether an answer helped.

There is **no AI chat box, no message composer, and no free-text conversation feature**. FAQ content is static in `index.html`; edit the `faqs` array to update it.

## Run locally

1. Install Node.js 20+.
2. Install the Vercel CLI: `npm i -g vercel`.
3. Run `vercel dev`.
4. Open the local URL shown by Vercel.

Without environment variables, the dashboard runs in local demo mode. Demo changes stay in that browser's local storage and are not sent to the live store.

## Enable admin login and a test database

Set these environment variables in Vercel Project Settings → Environment Variables:

- `ADMIN_PASSWORD` — password for the admin sign-in.
- `SESSION_SECRET` — long random secret used to sign admin sessions.
- `SUPABASE_URL` — Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role key. Server-side only; never expose it in frontend code.

Then run `supabase-schema.sql` in the Supabase SQL Editor. Add/import test products and orders into the two tables.

## Functional areas

- FAQ search, topic filters, accordion answers, keyboard shortcut `/`, and per-browser helpful votes.
- Product list, add, edit price/stock/status, and delete.
- Order list and status updates.
- Dashboard metrics derived from the current product/order data.
- Local demo mode with browser-persisted sample data.
- Responsive navigation, session handling, and connection status.

## FAQ content note

FAQ wording is deliberately cautious about store-specific policies. Confirm the real GameNest payment, delivery, cancellation, and refund policies before publishing these answers to customers. Replace generic guidance with the exact approved policy text.

## Production boundary

This project does **not** automatically connect to the production GameNest website or production database. It only reads/writes the Supabase project configured for this test deployment. Use a separate test database until you have verified the integration.