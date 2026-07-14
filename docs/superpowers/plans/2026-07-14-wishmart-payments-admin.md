# WishMart — Home auth, footer, admin, config-driven economy & Stripe

**Date:** 2026-07-14 · combined design + implementation plan (approved).

**Goal:** Add a home-page sign-in, a standard footer (© AIDO Technologies Ltd.),
sign-in-gated user sections, a super-admin subsystem with an admin-editable economy,
and **real Stripe payments** (test mode first) for buying credits and premium.

**Admin:** `siddhartha.mohapatra@gmail.com` (seeded `is_admin`).

**Honesty:** flips credits/premium from simulated to real money. Copy updated; credits
never convert back to cash. App still boots with no Supabase/Stripe env (demo fallback).

---

## PHASE A — Home auth, footer, gated nav (no migration)

### Task A1: Footer + legal pages
- [ ] `components/ui/Footer.tsx` — links Privacy (`/privacy`), Terms (`/terms`), Contact
  (`mailto:hello@aidotech.example` placeholder), social icons Instagram/Facebook/X → `#`
  placeholders; line "© 2026 AIDO Technologies Ltd." Rendered in `app/layout.tsx` after `<main>`.
- [ ] `app/privacy/page.tsx`, `app/terms/page.tsx` — simple static content pages.
- [ ] Verify build; commit `feat: add site footer and legal pages`.

### Task A2: Home sign-in hero
- [ ] In `app/page.tsx`, when `!authDisabled && !user`, render a hero card with
  "Continue with Google" (`signInWithGoogle`) + an email/password shortcut that calls `openAuth()`.
  Hidden when signed in. Commit `feat: home sign-in hero`.

### Task A3: Gate user-specific nav
- [ ] `components/ui/nav-items.ts` — mark Wallet/Sell/Premium/Me (`/me`) as `authOnly`.
- [ ] `TopBar` + `BottomTabBar` — hide `authOnly` items when `!user && !authDisabled`.
- [ ] Commit `feat: gate user-only navigation behind sign-in`.

---

## PHASE B — Config-driven economy + admin (`migration 0002`)

### Task B1: Migration 0002 — app_config + is_admin + admin RPCs
- [x] `supabase/migrations/0002_admin_config.sql`:
  - `app_config` singleton table: `id int pk default 1 check(id=1)`, `default_wc int`,
    `credits_per_usd int`, `premium_monthly_usd numeric`, `premium_yearly_usd numeric`; seed row
    (5000, 2000, 10, 100). Public read; writes only via admin RPC.
  - `profiles.is_admin boolean not null default false`; seed admin by email (also auto-granted in
    `handle_new_user` so it applies even if the admin signs up after the migration).
  - Rewrite `handle_new_user()` to read `default_wc`; `buy_credits()` to read `credits_per_usd`;
    `subscribe()` to read premium prices from `app_config`.
  - Helper `is_admin()` (reads caller's profile). Admin RPCs (SECURITY DEFINER, require admin):
    `admin_update_config(...)`, `admin_list_users()` (added — RLS scopes profiles to self),
    `admin_set_premium(uid, bool, plan)`, `admin_delete_product(pid)`, `admin_set_admin(uid, bool)`.
  - [x] Commit `feat: admin config table, is_admin, and admin RPCs`.

### Task B2: Admin page
- [x] `lib/supabase/types.ts` — `AppConfig`, `AdminUserRow`, extend `Profile` with `is_admin`.
- [x] `context/AuthProvider` already loads full profile → exposes `profile.is_admin`.
- [x] `app/admin/page.tsx` — admin-only (else "not authorized"): edit config form; user table
  (grant/revoke premium, toggle admin); listings table (delete). Uses admin RPCs.
- [x] Add Admin link to avatar menu when `is_admin`.
- [x] Verify build (green), lint, tests; commit `feat: super-admin dashboard`.

---

## PHASE C — Stripe payments, test mode (`migration 0003`)

### Task C1: Stripe plumbing + env
- [ ] `npm i stripe @stripe/stripe-js`.
- [ ] `lib/stripe/env.ts` (`hasStripeEnv`), `lib/stripe/server.ts` (server Stripe client).
- [ ] `.env.example` + README: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`,
  `STRIPE_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`.
- [ ] Commit `feat: stripe client + env plumbing`.

### Task C2: Checkout sessions
- [ ] `app/api/checkout/route.ts` (Node runtime) — authenticated; body `{ kind: 'credits'|'premium', usd?, plan? }`;
  creates a Stripe Checkout Session (payment mode) with `metadata { user_id, kind, usd|plan }`,
  success/cancel URLs; returns the URL. Credits: amount = `usd*100` cents. Premium: price from `app_config`.
- [ ] Wire `BuyCredits` and `/premium` to call it and redirect (`window.location = url`). When
  `!hasStripeEnv`, fall back to the existing simulated RPCs.
- [ ] Commit `feat: stripe checkout for credits and premium`.

### Task C3: Webhook grants
- [ ] `migration 0003_service_grants.sql` — `grant_credits_for(uid, usd)` and `grant_premium_for(uid, plan)`
  SECURITY DEFINER, executable by `service_role` only (mirror buy_credits/subscribe but take explicit uid).
- [ ] `lib/supabase/admin.ts` — service-role client (server-only).
- [ ] `app/api/stripe/webhook/route.ts` (Node runtime, raw body) — verify signature; on
  `checkout.session.completed` read metadata and call the grant RPC; idempotent on event id.
- [ ] Update receipts/copy to reflect real charges.
- [ ] Verify build; commit `feat: stripe webhook grants credits and premium`.

---

## PHASE D — Polish
- [ ] Honesty copy audit (real vs simulated), README (payments + admin + env), a11y on new forms.
- [ ] `npm run build`, `npm test`, `npm run lint` green. Commit `chore: docs + polish for payments and admin`.

## Manual gates (user, interactive)
- Add Stripe **test** keys + webhook secret + `SUPABASE_SERVICE_ROLE_KEY` + `NEXT_PUBLIC_SITE_URL`
  to `.env.local` and Vercel; register the webhook endpoint in the Stripe dashboard.
- Re-run migrations `0002` and `0003` in Supabase.
