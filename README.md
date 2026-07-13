# WishMart — Shop Anything. Buy Nothing.

A **guilt-free marketplace**: browse, wishlist, and "buy" products that don't exist yet.
Checkout charges nothing — it records *purchase intent* instead, giving creators real demand
signal without anyone spending a cent.

> ⚠️ **Everything here is fake.** There is no backend, no real payments, and no real AI.
> All products, wallets, "Demand Drops", top-ups, and assistant replies are client-side mock
> data. The wallet "top-up" and the shopping assistant are simulated — nothing is ever charged
> and no real model is called.

## Features

- **Glassmorphism UI** with an ambient gradient-mesh background, light + dark themes.
- **Mobile-app shell** — a frosted bottom tab bar on phones, top nav on desktop.
- Six core screens: Home, Product detail, Virtual Try-On, Demand Drops, Wallet, Creator Dashboard.
- Four extras: Wishlist (+ event lists), Shopper dashboard, Search + filters, AI assistant (mocked).
- Signature **Intent Receipt** ($0.00 charged) checkout moment.
- State (cart, wishlist, wallet, votes, drop entries, theme) persists in `localStorage`.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Vitest + React Testing Library.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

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
app/          route per screen + root layout, ambient bg, app shell
components/    ui/ (glass primitives, shell), product/, drops/, checkout/, assistant/
context/       AppStore (persisted cart/wishlist/wallet/votes) + usePersistedState
lib/           types, mock data, format/insights/assistant helpers (+ unit tests)
```
