# WishMart — Shop Anything. Buy Nothing.

A **guilt-free marketplace**: browse, wishlist, and "buy" products that don't exist yet.
Checkout charges nothing — it records *purchase intent* instead, giving creators real demand
signal without anyone spending a cent.

> ⚠️ **Real accounts, simulated money.** WishMart now has real user accounts and a real
> database (Supabase), but **no payment is ever processed**. Buying credits, going premium, and
> checking out all grant instantly with **nothing charged to any card**. The shopping assistant
> and Demand Drops remain mocked. Simulated charges are labelled honestly throughout the UI.

## Features

- **Accounts** — sign in with Google or email/password; editable profile (phone, shipping).
- **Wish-credit economy** — every account starts with **5000 credits**. Buy more at
  **2000 credits / $1** (min $5). Fake-buying a **real** product spends `round(price)` credits;
  fake-buying a **fake** product is free but adds to your running "fake spend".
- **Premium** ($10/mo or $100/yr, simulated) unlocks listing **real** products.
- **Marketplace** — list your own fake concepts (free) or real products (premium); they appear
  in a **From the Community** rail on Home and in Search.
- **Checkout requires sign-in** and is reachable from any page; the pending action resumes after
  you sign in.
- **Glassmorphism UI**, light + dark themes, and a mobile-app shell (frosted bottom tab bar).
- Signature **Intent Receipt** ($0.00 charged) showing credits spent and fake spend added.
- Cart, wishlist, votes, and theme stay in `localStorage`; balance, premium, ledger, and
  products are server-backed.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · **Supabase** (Postgres + Auth,
via `@supabase/supabase-js` + `@supabase/ssr`) · Vitest + React Testing Library.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + anon key
npm run dev                  # http://localhost:3000
```

Without Supabase env vars the app still boots in a **local "auth disabled" demo** (the original
client-side behaviour). To enable accounts, credits, premium, and selling, follow
[`supabase/README.md`](supabase/README.md): create a project, run
`supabase/migrations/0001_init.sql`, enable Google OAuth, and set:

```
NEXT_PUBLIC_SUPABASE_URL=…
NEXT_PUBLIC_SUPABASE_ANON_KEY=…
```

Money-moving operations run as Postgres `SECURITY DEFINER` RPCs with row-level security, so
balances can't be tampered with from the client.

> Next 16 note: session refresh lives in `middleware.ts`. Next prints a deprecation warning
> suggesting the newer `proxy.ts` convention — the middleware still works; migrating is optional.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also type-checks) |
| `npm test` | Run the unit tests |
| `npm run lint` | Lint |

## Deployment

Deploys to **Vercel** with zero config (framework auto-detected as Next.js). Push to the
`smohap/fakeshop` repository and import it in Vercel, or run the Vercel CLI.

## Project structure

```
app/          route per screen + root layout; /premium, /sell, /auth/callback
components/    ui/, product/, drops/, checkout/, assistant/, auth/, wallet/, sell/
context/       AppStore (local cart/wishlist/votes) + AuthProvider (accounts) + usePersistedState
lib/           types, mock data, credits, products (seed+community), supabase clients (+ tests)
middleware.ts  Supabase session refresh
supabase/      migrations/0001_init.sql (schema, RLS, money RPCs) + setup README
```
