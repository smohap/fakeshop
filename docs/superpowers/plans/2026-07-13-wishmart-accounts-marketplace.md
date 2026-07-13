# WishMart Accounts, Credits, Premium & Marketplace — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add Supabase-backed accounts, profiles, a Wish-credit economy, premium subscriptions, and a user marketplace to the existing WishMart Next.js app, with simulated payments.

**Architecture:** Supabase (Postgres + Auth) for identity/money/products; cookie sessions via `@supabase/ssr`; balances mutated only through atomic `SECURITY DEFINER` RPCs. Cart/wishlist/votes/theme stay client-local; profile/balance/premium/products/ledger are server-backed. Built in four dependency-ordered phases.

**Tech Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Supabase (`@supabase/supabase-js`, `@supabase/ssr`) · Vitest.

## Global Constraints

- One currency **Wish credits**: new profiles start at **5000**. Buy at **2000 credits per $1**, **min $5**. Spend at **1 credit = $1**, real-product buy costs `round(price_usd)` credits.
- Fake-product buy: **0 credits**, adds `price_usd` to buyer `fake_spend_total`.
- Only **premium** users may list `kind='real'` products; anyone may list `kind='fake'`.
- **Checkout requires sign-in.** Sign-in reachable from any page; resume the action after sign-in.
- Payments are **simulated** — no real charge; copy must label simulated charges honestly.
- Premium: **$10/month** or **$100/year**; sets `is_premium`, `premium_until`.
- Secrets are user-provided env vars, never committed: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Balances change **only via RPC**; RLS forbids direct balance writes. Existing 19 tests stay green.
- App must still boot with **no Supabase env** (clearly-labelled "auth disabled" fallback) for local dev.

---

## Manual prerequisites (user, interactive — before Phase 1 runtime testing)

- [ ] Create a Supabase project; copy the URL + anon key into `.env.local` (and later Vercel).
- [ ] Enable Google provider in Supabase Auth; set redirect URLs (`/auth/callback`, site URL).
- [ ] Run the SQL migration from Task 2 in the Supabase SQL editor.
- [ ] Authorize the Supabase connector in an interactive session for tooling.

*Code for phases can be written before this; end-to-end runtime verification needs it done.*

---

## PHASE 1 — Auth, profile, sign-in gate

### Task 1: Supabase clients + env plumbing

**Files:** Create `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/env.ts`, `middleware.ts`; Modify `.env.example`.

**Interfaces:** Produces `createBrowserClient()`, `createServerClient()` (async, cookie-aware), `hasSupabaseEnv(): boolean`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`.

- [ ] **Step 1: Install deps.** `npm i @supabase/supabase-js @supabase/ssr`
- [ ] **Step 2: `lib/supabase/env.ts`** — read the two `NEXT_PUBLIC_*` vars; export them plus `hasSupabaseEnv = !!(url && anon)`.
- [ ] **Step 3: `lib/supabase/client.ts`** — `createBrowserClient` from `@supabase/ssr` using env.
- [ ] **Step 4: `lib/supabase/server.ts`** — async `createServerClient` wiring Next `cookies()` get/set.
- [ ] **Step 5: `middleware.ts`** — refresh session per request (`@supabase/ssr` pattern); skip when `!hasSupabaseEnv`. Matcher excludes static assets.
- [ ] **Step 6: `.env.example`** — document both vars.
- [ ] **Step 7: Verify** `npm run build` compiles.
- [ ] **Step 8: Commit** `feat: add supabase clients and session middleware`.

### Task 2: Database migration (SQL)

**Files:** Create `supabase/migrations/0001_init.sql`.

- [ ] **Step 1:** Write the full schema from the spec §5 — `profiles`, `products`, `purchases`, `ledger`; a trigger `handle_new_user()` on `auth.users` insert that inserts `profiles` with `wish_balance=5000`; RLS policies (own-row read/update on profiles with no balance write; public read + owner-write on products; own-row read on purchases/ledger); and RPCs `buy_credits`, `fake_buy`, `subscribe`, `list_product` (all `SECURITY DEFINER`, validating the Global Constraints). Include the exact SQL (no placeholders).
- [ ] **Step 2:** Add `README` note + the manual step to run it. (Applied by the user in the Supabase SQL editor; also runnable via Supabase CLI.)
- [ ] **Step 3: Commit** `feat: add supabase schema, RLS, and money RPCs`.

### Task 3: Types + profile data helpers

**Files:** Create `lib/supabase/types.ts` (Profile, ProductRow, LedgerRow), `lib/credits.ts`; Test `lib/credits.test.ts`.

**Interfaces:** `creditsForUsd(usd)= usd>=5 ? usd*2000 : throw`; `creditsToSpend(priceUsd)=Math.round(priceUsd)`; `classifySeedKind(tag): 'real'|'fake'` (`tag==='real'` → real).

- [ ] **Step 1:** Write `lib/credits.ts` with the three pure functions.
- [ ] **Step 2:** Write `lib/credits.test.ts` — `creditsForUsd(5)===10000`, `creditsForUsd(1)` throws (below min), `creditsToSpend(128)===128`, `classifySeedKind('real')==='real'`, `classifySeedKind('prototype')==='fake'`.
- [ ] **Step 3:** Run `npm test` → pass. **Commit** `feat: add credit math and seed classification`.

### Task 4: AuthProvider + AuthModal + TopBar entry

**Files:** Create `context/AuthProvider.tsx`, `components/auth/AuthModal.tsx`, `app/auth/callback/route.ts`; Modify `components/ui/TopBar.tsx`, `app/layout.tsx`.

**Interfaces:** `useAuth()` → `{ user, profile, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut, refreshProfile, openAuth(returnTo?), authOpen, closeAuth }`.

- [ ] **Step 1:** `AuthProvider` — subscribe to `onAuthStateChange`; load `profile` when signed in; expose the interface. When `!hasSupabaseEnv`, expose a no-op provider with `loading=false, user=null` and an "auth disabled" flag.
- [ ] **Step 2:** `AuthModal` — Google button (`signInWithOAuth({provider:'google', options:{redirectTo:/auth/callback}})`) + email/password with a sign-up toggle; error display; closes and runs the pending action on success.
- [ ] **Step 3:** `app/auth/callback/route.ts` — exchange the code for a session, redirect back.
- [ ] **Step 4:** `TopBar` — show "Sign in" when signed out (opens modal), avatar menu (Profile, Sign out) when signed in.
- [ ] **Step 5:** Mount `<AuthProvider>` (inside `AppStore`) and `<AuthModal/>` in `layout.tsx`.
- [ ] **Step 6: Verify** (needs prerequisites) sign-in with Google + email works; profile row auto-created with 5000 credits.
- [ ] **Step 7: Commit** `feat: add auth provider, sign-in modal, and oauth callback`.

### Task 5: Profile page + checkout sign-in gate

**Files:** Modify `app/me/page.tsx`, `components/checkout/CartDrawer.tsx`, `context/AppStore.tsx`.

- [ ] **Step 1:** `/me` — when signed in, show an editable profile form (display name, phone, address fields) saving to `profiles`; show plan + credit balance; when signed out, show a "Sign in to see your profile" CTA.
- [ ] **Step 2:** Checkout gate — in `CartDrawer.doCheckout`, if `!user` call `openAuth()` (remember intent) and return; after sign-in, resume checkout.
- [ ] **Step 3:** `AppStore` reads `wish_balance`/`fake_spend_total`/`is_premium` from `profile` when signed in (falls back to local demo values when auth disabled).
- [ ] **Step 4: Verify** checkout blocks when signed out and resumes after sign-in; profile edits persist.
- [ ] **Step 5: Commit** `feat: profile editing and checkout sign-in gate`.

---

## PHASE 2 — Wish-credit economy

### Task 6: Buy-credits flow (replaces top-up tiles)

**Files:** Modify `app/wallet/page.tsx`; Create `components/wallet/BuyCredits.tsx`.

- [ ] **Step 1:** Replace the three fixed top-up tiles with a **Buy credits** panel: a $ amount input (min 5) → preview `usd*2000` credits → "Buy (simulated)" calls `buy_credits(usd)` RPC → refresh profile + ledger. Validation for `< $5`.
- [ ] **Step 2:** Wallet card shows live `wish_balance`; activity list reads `ledger`.
- [ ] **Step 3: Verify** buying $5 adds 10,000 credits and a ledger row; `<$5` is rejected.
- [ ] **Step 4: Commit** `feat: buy-credits flow backed by supabase RPC`.

### Task 7: Spend credits on real products (checkout + product page)

**Files:** Modify `components/checkout/CartDrawer.tsx`, `components/checkout/ReceiptModal.tsx`, `app/product/[id]/page.tsx`, `components/product/ProductCard.tsx`, `context/AppStore.tsx`.

- [ ] **Step 1:** Tag cart items with `kind` (from `classifySeedKind` for seed items, or DB `kind`).
- [ ] **Step 2:** Checkout calls `fake_buy(items)` RPC: real items debit `round(price)` credits (block + "Buy credits" prompt if short), fake items add `price` to `fake_spend_total`.
- [ ] **Step 3:** Receipt shows **credits spent** and **fake spend added**, still "$0.00 charged".
- [ ] **Step 4:** Product/card CTAs label real vs fake ("Fake-buy · N credits" vs "Fake-buy · free").
- [ ] **Step 5: Verify** buying a real seed product debits credits; insufficient balance is blocked; fake product adds to fake spend.
- [ ] **Step 6: Commit** `feat: credit-spending checkout for real vs fake products`.

---

## PHASE 3 — Premium subscription

### Task 8: Premium page + subscribe RPC

**Files:** Create `app/premium/page.tsx`; Modify `components/ui/nav-items.ts`/menus as needed.

- [ ] **Step 1:** `/premium` — two plan cards ($10/mo, $100/yr), "Subscribe (simulated)" calls `subscribe(plan)` → sets premium; shows current status/renewal when already premium.
- [ ] **Step 2:** Surface premium state in `/me` and the avatar menu.
- [ ] **Step 3: Verify** subscribing flips `is_premium` and sets `premium_until`; UI reflects it.
- [ ] **Step 4: Commit** `feat: premium subscription page and RPC`.

---

## PHASE 4 — Marketplace / selling

### Task 9: Sell page (list fake/real products)

**Files:** Create `app/sell/page.tsx`, `components/sell/ProductForm.tsx`.

- [ ] **Step 1:** Form: name, category, emoji, price, description, kind toggle. Non-premium → `real` disabled with an upsell link to `/premium`. Submit calls `list_product` RPC (rejects real for non-premium defensively).
- [ ] **Step 2:** Require sign-in (reuse gate). Show the user's listed products with delete.
- [ ] **Step 3: Verify** a fake product lists for anyone; a real product only for premium; RPC rejects otherwise.
- [ ] **Step 4: Commit** `feat: sell page for listing fake and real products`.

### Task 10: Surface community products

**Files:** Modify `app/page.tsx`, `app/search/page.tsx`; Create `lib/products.ts` (merge seed + DB).

- [ ] **Step 1:** `lib/products.ts` — fetch DB products and expose a merged list (seed + community) with a common shape; `kind` resolved.
- [ ] **Step 2:** Add a "From the Community" rail on Home and include community products in Search.
- [ ] **Step 3:** Product detail resolves both seed (`/product/<id>`) and DB (`/product/<uuid>`) items.
- [ ] **Step 4: Verify** a newly-listed product appears on Home/Search and is buyable per its kind.
- [ ] **Step 5: Commit** `feat: surface community products across browse and search`.

---

## PHASE 5 — Polish & docs

### Task 11: A11y, empty/error states, README, env docs

- [ ] **Step 1:** Auth modal + forms keyboard-accessible; errors announced; simulated-charge copy audited.
- [ ] **Step 2:** Update `README.md` — accounts, credit economy, premium, selling, required env vars, and the "simulated payments" disclaimer.
- [ ] **Step 3:** `npm run build`, `npm test`, `npm run lint` all green.
- [ ] **Step 4: Commit** `chore: a11y, docs, and env setup for accounts + marketplace`.

---

## Self-Review

**Spec coverage:** Auth+profile+gate (T1,T4,T5) · Supabase backend/RLS/RPC (T1,T2) · credit economy 5000/2000-per-$1/$5-min/1:1-spend (T3,T6,T7) · premium $10-$100 gating real listings (T8,T9) · marketplace fake-any / real-premium + fake-expense vs credit-spend (T7,T9,T10) · seed real/fake mapping (T3,T7,T10) · simulated payments (T6,T8) · client-local vs server state (T5) · testing (T3,T6,T7) · manual gates (prereqs, T2). No gaps.

**Placeholder scan:** Task 2's SQL is written in full during implementation (flagged "no placeholders"); all interface signatures are concrete. No TBD/TODO.

**Type consistency:** `creditsForUsd`/`creditsToSpend`/`classifySeedKind` (T3) used identically in T6/T7/T10. `fake_buy(items)`, `buy_credits(usd)`, `subscribe(plan)`, `list_product` names consistent between T2 (definition) and consumers (T6–T9). `useAuth()` shape stable across T4/T5/T8/T9.
