# WishMart — Design Spec

**Date:** 2026-07-13
**Status:** Approved (design), pending implementation plan
**Owner:** smohap

## 1. Summary

WishMart is a "guilt-free" fake shopping web app: users browse, wishlist, and "buy"
products that don't exist yet. No money ever moves in the core flow — checkout records
*purchase intent* instead of charging a card. A secondary WishCoin/WishCard layer powers
"Demand Drops" where a subset of fake buyers win a real product.

This build reproduces the six views of the existing mockup, restyled with a
**glassmorphism** aesthetic and a **native-mobile-app shell**, and adds four PRD extras.
Everything is client-side mock data; there is no backend and no real payment processing.

- **Repo:** github.com/smohap/fakeshop
- **Hosting:** Vercel
- **Source of truth for content/behavior:** `wishmart-mockup.html` and `wishmart-prd.html`
  in the project root (the mockup defines the concrete interactions; the PRD defines intent).

## 2. Goals / Non-goals

### Goals
- Faithfully reproduce the six mockup views with correct interactions.
- Glassmorphism visual system with light + dark support.
- Mobile-first app shell (bottom tab bar) that adapts to a wider desktop layout.
- Add four extras: Wishlist, Shopper dashboard, AI assistant (mocked), Search + filters.
- Persist user state (cart, wishlist, wallet, votes, drop entries) across refreshes.
- Deploy to Vercel from the GitHub repo.

### Non-goals
- No real backend, database, auth, or real payments.
- No real AI/LLM calls — the assistant returns scripted/heuristic mock responses.
- Not implementing the full 31-section PRD (social feed, livestreams, moderation,
  crowdfunding, real preorders, AR camera, etc. are out of scope for v1).
- No exhaustive end-to-end test suite in v1.

## 3. Tech stack

- **Next.js (App Router) + TypeScript.**
- **Tailwind CSS** for styling; a small set of glass utility classes + a `<Glass>` primitive.
- **`next/font`** for Archivo (display), Inter (body), Space Mono (mono).
- **React Context** for app state, persisted to `localStorage`.
- **Vitest + React Testing Library** for targeted logic tests.
- Deployed on **Vercel**; static/client-rendered (no server data fetching required).

## 4. Design system (glassmorphism)

- **Ambient background:** fixed gradient-mesh of soft color blobs (green / violet / pink)
  behind all content, so frosted surfaces refract something. Distinct light and dark meshes.
- **Glass surfaces:** translucent background + `backdrop-filter: blur(…)`, 1px translucent
  border (light on top, subtle shadow below), large corner radius. Encapsulated in a
  reusable `<Glass>` component and Tailwind utilities so blur/opacity are consistent.
- **Palette:** retain WishMart green `#2E9E4E` (intent accent) and `#217A3C` (intent-dark).
  Retain the six product tag colors from the mockup:
  - real `#2E9E4E`, prototype `#E0942B`, ai `#7C5CE0`, design `#2F7DE0`,
    crowd `#E8486A`, community `#E0629A`.
- **Theme:** light + dark via `prefers-color-scheme` and a manual toggle;
  respect `prefers-reduced-motion`.
- **Accessibility:** maintain readable contrast over glass (text sits on sufficiently
  opaque glass, not directly on the busy mesh); focus states preserved; tap targets ≥ 44px
  on mobile.

## 5. App shell & navigation

- **Mobile (< ~768px):** compact frosted top bar (logo + search affordance + cart badge)
  and a fixed frosted **bottom tab bar** with 5 primary tabs:
  **Home · Drops · Wishlist · Wallet · Me.** Reads like a native app.
- **Desktop:** primary tabs move to the top (like the mockup); grids widen to multi-column.
- **Contextual screens** (product detail, try-on, creator dashboard, search, assistant)
  are reached from within primary screens rather than the tab bar.
- **AI assistant:** a floating action button visible app-wide opens a frosted slide-up
  chat panel.

## 6. Screens & routes

| Route | Screen | Notes |
|---|---|---|
| `/` | Home | category pills, "Most Wanted" rail (sorted by intent), "New Concepts" rail |
| `/product/[id]` | Product detail | intent meter, vote chips, spec table, add-to-cart → receipt |
| `/product/[id]/try-on` | Virtual try-on | color + size swatches, live figure preview, fit readout |
| `/drops` | Demand Drops | enter with WishCoins, live odds, spend-limit + balance checks |
| `/wallet` | WishCard | balance, daily spend limit slider, top-up tiles, transaction list |
| `/wishlist` | Wishlist *(extra)* | saved items; event lists (Birthday, Christmas, Travel, …) |
| `/dashboard` | Creator dashboard | intent stats, weekly bars, heatmap, poll, launch-readiness gauge |
| `/me` | Shopper dashboard *(extra)* | items "bought", money "saved", intent score, shopping personality |
| `/search` | Search *(extra)* | text search + category/tag/price filters over products |
| global | AI assistant *(extra)* | floating button → frosted slide-up chat, scripted replies |

## 7. State model

Single app store (via context) with slices, all persisted to `localStorage`:

- **cart**: array of items (name, emoji, price, tag). Checkout clears cart, adds to
  `savedTotal`, shows Intent Receipt ($0.00 charged).
- **wishlist**: set of product ids; optional event-list grouping.
- **wallet**: `balance` (WishCoins), `dailyLimit`, `transactions[]`. Top-up adds coins
  (labeled as the only real-money touchpoint, but mocked — no real charge). Drop entry
  debits coins, subject to balance and daily limit.
- **votes**: selected vote per product (love / would-buy / maybe / expensive / improve / no).
- **enteredDrops**: set of drop ids.
- **theme**: light | dark.

State mutations are synchronous and local; no network. A small `usePersistedState` hook
handles hydration-safe localStorage read/write (guard against SSR/first-paint mismatch).

## 8. Data (`lib/data.ts`, `lib/types.ts`)

Ported from the mockup and lightly expanded:
- `TAG_META`, `CATEGORIES`, `PRODUCTS` (id, name, cat, tag, price, intent, emoji, bg,
  creator, stage), `DROPS`, `TOPUPS`, seed `TRANSACTIONS`, dashboard series
  (weekly bars, heatmap, poll, top cities), and shopper-dashboard derived stats.
- Types in `lib/types.ts` (`Product`, `Tag`, `Drop`, `Transaction`, `CartItem`, …).

## 9. Signature interactions (must preserve)

- **Intent Receipt:** checkout slides down a perforated receipt reading "$0.00 CHARGED /
  Your purchase intent has been recorded", awards intent points, adds price to "saved" total.
- **Demand Drop entry:** validates balance and daily spend limit; debits WishCoins;
  updates live odds and transaction list.
- **Wallet top-up:** adds WishCoins, records a "real charge" transaction (mocked).
- **Try-on:** changing color updates the figure; changing size updates selection.

## 10. Testing

Targeted Vitest + RTL tests for logic, not full UI coverage:
- cart add/remove and badge count;
- checkout clears cart and increments saved total;
- wallet daily-limit enforcement and insufficient-balance guard on drop entry;
- drop odds recomputation;
- wishlist toggle + persistence round-trip.

## 11. Deployment

- Initialize git in the project; push to `github.com/smohap/fakeshop`.
- Connect Vercel to the repo for preview + production deploys.
- **Both GitHub push and Vercel connection require the user to authorize the connection
  in an interactive session** — implementation plan will call these out as manual gates.

## 12. Open risks

- Glass `backdrop-filter` performance on low-end mobile — keep blur radii moderate and the
  number of simultaneously-blurred layers small.
- Hydration mismatches from `localStorage`/theme — read persisted state after mount.
- Scope: six views + four extras is large for v1; AI assistant is the most cuttable if we
  need to trim.
