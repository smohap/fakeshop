# WishMart — Accounts, Credits, Premium & Marketplace Design Spec

**Date:** 2026-07-13
**Status:** Draft — pending user review
**Owner:** smohap
**Builds on:** `2026-07-13-wishmart-design.md` (the existing client-side app)

## 1. Summary

Add real user accounts and a creator marketplace to WishMart. Today the app is 100%
client-side with no backend, no auth, and no real money. This spec introduces a **Supabase**
backend (Postgres + Auth) for identity, profiles, a Wish-credit economy, premium
subscriptions, and user-created products. Payments are **simulated** (no real charge) but the
flows and ledger are real.

Built in **four phases** (one spec, sequenced by dependency):
1. Auth + profile + global sign-in + checkout gate
2. Wish-credit economy (balance, buy credits, spend on real products)
3. Premium subscription
4. Marketplace / selling (list fake or real products)

## 2. Confirmed rules (from the user)

- **Currency:** one currency, **Wish credits**. New profiles start at **5000** credits.
- **Buying credits:** **2000 credits per $1**, **minimum $5** purchase (= 10,000 credits).
  Replaces the old WishCoin top-up tiers ($0.99/$1.99/$3.99).
- **Spending / conversion:** **1 Wish credit = $1 of fake-buying power.** Fake-buying a
  **real** product debits `round(price_usd)` credits.
- **Fake products:** fake-buying a **fake** product costs **no credits** but adds its
  `price_usd` to the **buyer's** running "fake spend" total (the existing "you've spent $X,
  saved every cent" tracker).
- **Selling:** any signed-in user can list a **fake** product for free. **Premium** users can
  list **fake or real** products.
- **Checkout requires sign-in.** Sign-in is reachable from **any page**.
- **Premium subscription:** **$10/month** or **$100/year**, unlocks real-product selling.
- **Payments simulated:** grants credits / subscription instantly, no card charged.

## 3. Non-goals

- No real payment processing (no Stripe yet). Simulated only; Stripe test mode is a later option.
- No real product fulfillment/shipping (Demand Drops stay simulated).
- No email verification flows, password reset, or MFA in v1 (Supabase defaults only).
- No admin/moderation tooling, seller payouts, or reviews in v1.

## 4. Tech additions

- **Supabase**: Postgres + Auth (Google OAuth + email/password).
- **`@supabase/supabase-js`** and **`@supabase/ssr`** for App Router (cookie-based sessions,
  server + client clients, middleware session refresh).
- **Env vars** (user-provided, never committed): `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Google OAuth client configured in the Supabase dashboard.
- Money-moving operations run as **Postgres RPC functions** (`SECURITY DEFINER`) so balances
  can't be tampered with from the client.

## 5. Data model (Postgres)

```
profiles
  id uuid PK  -> auth.users.id
  email text
  display_name text
  phone text
  address_line1 text, address_line2 text, city text, region text,
    postal_code text, country text
  wish_balance int     not null default 5000
  fake_spend_total numeric not null default 0
  is_premium bool      not null default false
  premium_plan text            -- 'monthly' | 'yearly' | null
  premium_until timestamptz
  created_at timestamptz default now()

products
  id uuid PK
  seller_id uuid -> profiles.id
  name text, category text, tag text, emoji text, bg text, description text
  kind text not null            -- 'fake' | 'real'
  price_usd numeric not null
  created_at timestamptz default now()
  -- constraint: kind='real' only allowed when seller.is_premium at insert time (enforced in RPC)

purchases
  id uuid PK
  buyer_id uuid -> profiles.id
  product_id uuid -> products.id (nullable for seed catalog items)
  seed_ref int                   -- id from lib/data.ts when product is a seed item
  kind text                      -- 'fake' | 'real'
  credits_spent int default 0
  fake_expense numeric default 0
  created_at timestamptz default now()

ledger
  id uuid PK
  profile_id uuid -> profiles.id
  type text                      -- 'credit_purchase' | 'credit_spend' | 'fake_expense' | 'subscription'
  delta int default 0            -- credit change (+/-)
  usd numeric default 0          -- simulated dollars involved
  note text
  created_at timestamptz default now()
```

**RLS:** `profiles` — a user reads/updates only their own row (no direct balance writes;
balance changes only via RPC). `products` — everyone reads; a user inserts/updates/deletes
only rows where `seller_id = auth.uid()`. `purchases`/`ledger` — a user reads only their own;
inserts only via RPC.

**RPC functions (SECURITY DEFINER, atomic):**
- `buy_credits(usd numeric)` — require `usd >= 5`; add `usd*2000` credits; insert ledger row.
- `fake_buy(items jsonb)` — for each item: if `kind='real'` debit `round(price)` credits
  (fail if insufficient), else add `price` to `fake_spend_total`; insert purchases + ledger;
  return new balances.
- `subscribe(plan text)` — set `is_premium=true`, `premium_plan`, `premium_until` (+1 month /
  +1 year); insert ledger row (usd 10 or 100).
- `list_product(...)` — insert product; reject `kind='real'` unless caller `is_premium`.

## 6. Auth & session

- **`AuthProvider`** (client) exposes `{ user, profile, loading, signInWithGoogle,
  signInWithEmail, signUpWithEmail, signOut, refreshProfile }`.
- **`middleware.ts`** refreshes the Supabase session cookie on each request via `@supabase/ssr`.
- **Sign-in modal** (`AuthModal`) reachable from any page: a "Sign in" button in the `TopBar`
  (replaced by an avatar/menu when signed in) and opened programmatically by the checkout gate.
  Offers Google button + email/password (with a sign-up toggle).
- **Profile bootstrap:** on first sign-in, a DB trigger (`on auth.users insert`) creates the
  `profiles` row with `wish_balance = 5000`.

## 7. State migration (existing `AppStore`)

- **Move to Supabase (per-user, server-backed):** `wish_balance`, `fake_spend_total`,
  `is_premium`, transactions/ledger, purchases, user products.
- **Stay client-local (localStorage):** `cart`, `wishlist`, `votes`, `theme`, and transient UI
  (drawer/receipt/assistant). The store reads balance/premium from `profile` when signed in.
- Demand Drops entry now debits credits via `fake_buy`-style RPC (real-money top-up tiles on
  the wallet page are replaced by the new "Buy credits" flow).

## 8. Product catalogue & buy behavior

- **Seed catalogue** (`lib/data.ts`) stays for the browse rails. Mapping to the new model:
  a seed product with tag **`real`** behaves as **kind `real`** (fake-buying debits
  `round(price)` credits); every other tag behaves as **kind `fake`** (adds `price` to fake
  spend). This gives immediate real-vs-fake behavior without requiring user listings first.
- **User-created products** appear in a **"From the Community"** rail on Home and in Search,
  merged with seed items.
- **Checkout (sign-in required):** split cart into real vs fake; real items require sufficient
  credits (else prompt "Buy credits"); call `fake_buy(items)`; the Intent Receipt now shows
  **credits spent** and **fake spend added**, still "$0.00 charged".

## 9. New / changed screens

| Route | Change |
|---|---|
| global | `AuthModal` + `AuthProvider`; `TopBar` shows Sign in / avatar menu |
| `/me` (Profile) | add editable profile form (phone, address); show plan + credit balance |
| `/wallet` | replace real-money top-ups with **Buy credits** ($ amount ≥ 5 → ×2000); ledger |
| `/premium` (new) | subscription page: $10/mo or $100/yr, simulated checkout → `subscribe` |
| `/sell` (new) | list a product form; real option gated behind premium |
| `/product/[id]` | buy button reflects real (credits) vs fake (adds to fake spend) |
| checkout | sign-in gate; credit check; updated receipt |

## 10. Error handling

- Not signed in at a gated action → open `AuthModal`, resume the action after sign-in.
- Insufficient credits for a real buy → inline message + link to `/wallet` Buy credits.
- Non-premium trying to list a real product → the real option is disabled with an upsell to
  `/premium`; RPC also rejects it defensively.
- Supabase/network errors → toast/inline error; no partial balance changes (RPCs are atomic).
- Missing env vars (no Supabase configured) → app runs in a clearly-labelled "auth disabled"
  fallback so local dev without keys still boots.

## 11. Testing

- Unit (Vitest): credit math (`usd*2000`, `$5` min), `round(price)` spend conversion, real-vs-
  fake classification of seed products, cart split (real/fake) and receipt totals, premium
  gating logic for `kind='real'`.
- RPC logic is covered by pure TS mirrors of the rules where practical; the SQL functions
  themselves are validated manually against a Supabase instance.
- Existing 19 tests must stay green.

## 12. Deployment / manual gates (need the user, interactive)

- Create a Supabase project; run the SQL migration (tables, RLS, triggers, RPCs).
- Configure Google OAuth in Supabase; set redirect URLs.
- Provide `NEXT_PUBLIC_SUPABASE_URL` / `_ANON_KEY` as env vars (local `.env.local` + Vercel).
- Authorize the Supabase connector in an interactive session for tooling.
- (Still pending from before: push to github.com/smohap/fakeshop; deploy on Vercel.)

## 13. Risks

- Client-tamperable balances → mitigated by RPC + RLS (no direct balance writes).
- Scope: four subsystems is large; the plan sequences them so each phase is shippable.
- The app's "no real money" identity changes to "real accounts, simulated money" — copy must
  stay honest (label simulated charges clearly).
