# Solara Global – Investment Platform

Public website → Investment checkout (Stripe) → automatic investor account → Investor Portal → Admin Control Panel.

- `apps/web` – Next.js 15 (App Router) + Tailwind website, investor portal and admin panel
- `apps/api` – Express 5 + MongoDB (Mongoose) + Stripe REST API (also used later by the iOS/Android app)

## Quick start

1. Install Node 20+ and MongoDB (local) or create a free MongoDB Atlas cluster.
2. From this folder: `npm install`
3. `cp apps/api/.env.example apps/api/.env` (edit `MONGODB_URI` if you use Atlas) and `cp apps/web/.env.example apps/web/.env.local`
4. `npm run seed` – creates the admin and (in development) a demo investor with sample content
5. `npm run dev` – website http://localhost:3000, API http://localhost:4000

Seeded logins (change before going live):

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | ChangeMe!12345 |
| Demo investor | investor@example.com | Investor12345 |

Admin panel: `/admin` · Investor portal: `/portal` · Login: `/login`

## Payments

With no `STRIPE_SECRET_KEY` the app runs in **demo mode**: checkout goes to a fake payment page so the whole flow (account creation, agreement PDF, portal) can be tested. Demo mode is disabled when `NODE_ENV=production`.

For real payments set in `apps/api/.env`: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. Locally run
`stripe listen --forward-to localhost:4000/api/webhooks/stripe` and use the printed signing secret. Card and US bank (ACH) are enabled; ACH must be activated in your Stripe dashboard.

## Email

Without SMTP settings, emails (set-password link, welcome, reset) are printed in the API console. Set `SMTP_HOST/PORT/USER/PASS/FROM` for real delivery.

## Editing content

All website text lives in `apps/web/src/content/site.ts`. Everything marked **PLACEHOLDER** (team, figures, legal pages, contact details, social links) must be replaced with the client's real, lawyer-approved content. The text and illustrations are original, not copied from smartplus.inc.

## Before going live

- Replace all `JWT_*` secrets with long random values; set `NODE_ENV=production`, `WEB_URL`, a strong `ADMIN_PASSWORD`
- Use Stripe live keys and register the production webhook
- Host uploads (`apps/api/uploads`) on persistent/private storage and back them up
- Have a securities/investment lawyer review the checkout confirmations, agreement template and risk wording
- Serve over HTTPS

## Security features

bcrypt passwords, short-lived JWT in httpOnly cookies (Bearer tokens also accepted for mobile), refresh rotation, lockout after 5 failed logins, rate limiting, helmet, zod validation, private files only through authenticated endpoints, audit log, CSV formula-injection guard.

## Mobile apps

Not built yet. Recommended next step: Expo (React Native) app using this same API with Bearer tokens.

## Note

The API was verified with typecheck and a stubbed-database test run (auth, roles, lockout, checkout validation, CSV, PDF). It has not been exercised against a live MongoDB, Stripe or SMTP, so test those on your machine first.
