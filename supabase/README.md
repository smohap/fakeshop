# Supabase setup

WishMart's accounts, credits, premium, and marketplace features are backed by
Supabase (Postgres + Auth). The app still boots without it (auth-disabled
fallback), but these steps light up the real flows.

## 1. Create a project

Create a project at [supabase.com](https://supabase.com). From **Project
Settings → API**, copy the **Project URL** and the **anon public** key into
`.env.local` (see `.env.example`):

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

## 2. Run the migration

Open the **SQL editor** in the Supabase dashboard, paste the contents of
[`migrations/0001_init.sql`](migrations/0001_init.sql), and run it. This creates
the `profiles`, `products`, `purchases`, and `ledger` tables, the new-user
trigger (every sign-up gets a profile with **5000 Wish credits**), row-level
security, and the money RPCs (`buy_credits`, `fake_buy`, `subscribe`,
`list_product`).

Then run [`migrations/0002_admin_config.sql`](migrations/0002_admin_config.sql).
This adds the `app_config` singleton (the economy constants — starting credits,
credits-per-$1, premium prices — become **admin-editable** at runtime),
`profiles.is_admin`, the admin RPCs (`admin_update_config`, `admin_list_users`,
`admin_set_premium`, `admin_set_admin`, `admin_delete_product`), and rewrites
`handle_new_user` / `buy_credits` / `subscribe` to read `app_config`. The
super-admin (`siddhartha.mohapatra@gmail.com`) is seeded with `is_admin = true`
and reaches the dashboard at `/admin`.

> Alternatively, with the [Supabase CLI](https://supabase.com/docs/guides/cli):
> `supabase db push` (after `supabase link`).

## 3. Enable Google OAuth (optional but recommended)

**Authentication → Providers → Google**: enable it and paste a Google OAuth
client ID/secret. Under **Authentication → URL Configuration**, add your site URL
and the redirect `…/auth/callback` (e.g. `http://localhost:3000/auth/callback`
for local dev, and your Vercel URL in production). Email/password sign-in works
with no extra configuration.

## What's enforced server-side

- Balances change **only** through the `SECURITY DEFINER` RPCs — clients can't
  write `wish_balance`, `fake_spend_total`, or `is_premium` directly (column
  grants + RLS).
- `buy_credits` requires **≥ $5**; `list_product` rejects `kind='real'` for
  non-premium sellers; `fake_buy` fails atomically if credits are insufficient.
- Payments are **simulated** — no card is ever charged.
