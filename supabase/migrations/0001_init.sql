-- WishMart — Accounts, Credits, Premium & Marketplace
-- Migration 0001: schema, RLS, new-user trigger, and money RPCs.
--
-- Run this in the Supabase SQL editor (or `supabase db push`). It is idempotent
-- enough to re-run during development, but treat it as the initial schema.
--
-- Money model (see design spec):
--   * New profiles start at 5000 Wish credits.
--   * Buy credits: 2000 credits per $1, minimum $5 purchase.
--   * Spend: fake-buying a REAL product debits round(price_usd) credits.
--   * Fake-buying a FAKE product costs 0 credits but adds price_usd to the
--     buyer's fake_spend_total.
--   * Only premium users may list kind='real' products.
--
-- Balances change ONLY through the SECURITY DEFINER RPCs below. RLS + column
-- grants forbid clients from writing balance columns directly.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  phone text,
  address_line1 text,
  address_line2 text,
  city text,
  region text,
  postal_code text,
  country text,
  wish_balance int not null default 5000,
  fake_spend_total numeric not null default 0,
  is_premium boolean not null default false,
  premium_plan text,                         -- 'monthly' | 'yearly' | null
  premium_until timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  category text,
  tag text,
  emoji text,
  bg text,
  description text,
  kind text not null check (kind in ('fake', 'real')),
  price_usd numeric not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists products_seller_idx on public.products(seller_id);
create index if not exists products_created_idx on public.products(created_at desc);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,  -- null for seed items
  seed_ref int,                              -- id from lib/data.ts for seed items
  kind text check (kind in ('fake', 'real')),
  credits_spent int not null default 0,
  fake_expense numeric not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists purchases_buyer_idx on public.purchases(buyer_id);

create table if not exists public.ledger (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('credit_purchase', 'credit_spend', 'fake_expense', 'subscription')),
  delta int not null default 0,              -- credit change (+/-)
  usd numeric not null default 0,            -- simulated dollars involved
  note text,
  created_at timestamptz not null default now()
);
create index if not exists ledger_profile_idx on public.ledger(profile_id, created_at desc);

-- ---------------------------------------------------------------------------
-- New-user trigger: create a profile row (5000 credits) on sign-up.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, email, display_name, wish_balance)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    5000
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles  enable row level security;
alter table public.products  enable row level security;
alter table public.purchases enable row level security;
alter table public.ledger    enable row level security;

-- profiles: read/update only your own row. Balance columns are protected by the
-- column grants below (clients may only update profile-editable columns).
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- products: everyone reads; a user writes only their own rows.
drop policy if exists products_select_all on public.products;
create policy products_select_all on public.products
  for select using (true);

drop policy if exists products_insert_own on public.products;
create policy products_insert_own on public.products
  for insert with check (auth.uid() = seller_id);

drop policy if exists products_update_own on public.products;
create policy products_update_own on public.products
  for update using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

drop policy if exists products_delete_own on public.products;
create policy products_delete_own on public.products
  for delete using (auth.uid() = seller_id);

-- purchases / ledger: read only your own; inserts happen only via RPC.
drop policy if exists purchases_select_own on public.purchases;
create policy purchases_select_own on public.purchases
  for select using (auth.uid() = buyer_id);

drop policy if exists ledger_select_own on public.ledger;
create policy ledger_select_own on public.ledger
  for select using (auth.uid() = profile_id);

-- ---------------------------------------------------------------------------
-- Grants — enforce "no direct balance writes" at the column level.
-- ---------------------------------------------------------------------------

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (
  display_name, phone,
  address_line1, address_line2, city, region, postal_code, country
) on public.profiles to authenticated;

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

grant select on public.purchases to authenticated;
grant select on public.ledger to authenticated;

-- ---------------------------------------------------------------------------
-- Money RPCs (SECURITY DEFINER, atomic). A raised exception rolls the whole
-- call back, so balances never change partially.
-- ---------------------------------------------------------------------------

-- Buy credits: usd >= 5, adds usd*2000 credits.
create or replace function public.buy_credits(usd numeric)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  v_credits int;
  v_balance int;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if usd < 5 then raise exception 'min_purchase_5'; end if;

  v_credits := round(usd * 2000);
  update public.profiles
    set wish_balance = wish_balance + v_credits
    where id = uid
    returning wish_balance into v_balance;

  insert into public.ledger (profile_id, type, delta, usd, note)
    values (uid, 'credit_purchase', v_credits, usd, 'Bought Wish credits (simulated)');

  return jsonb_build_object('wish_balance', v_balance, 'added', v_credits);
end;
$$;

-- Fake-buy a cart. items = jsonb array of
--   { kind: 'real'|'fake', price_usd: number, product_id?: uuid, seed_ref?: int }
-- Real items debit round(price) credits (fails if short); fake items add price
-- to fake_spend_total. Returns the new balances.
create or replace function public.fake_buy(items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  item jsonb;
  v_kind text;
  v_price numeric;
  v_product uuid;
  v_seed int;
  v_credits int;
  v_balance int;
  v_spend numeric;
begin
  if uid is null then raise exception 'not_authenticated'; end if;

  for item in select * from jsonb_array_elements(coalesce(items, '[]'::jsonb)) loop
    v_kind    := coalesce(item->>'kind', 'fake');
    v_price   := coalesce((item->>'price_usd')::numeric, 0);
    v_product := nullif(item->>'product_id', '')::uuid;
    v_seed    := nullif(item->>'seed_ref', '')::int;

    if v_kind = 'real' then
      v_credits := round(v_price);
      select wish_balance into v_balance from public.profiles where id = uid for update;
      if v_balance < v_credits then
        raise exception 'insufficient_credits';
      end if;
      update public.profiles set wish_balance = wish_balance - v_credits where id = uid;
      insert into public.purchases (buyer_id, product_id, seed_ref, kind, credits_spent)
        values (uid, v_product, v_seed, 'real', v_credits);
      insert into public.ledger (profile_id, type, delta, usd, note)
        values (uid, 'credit_spend', -v_credits, 0, 'Fake-bought a real product');
    else
      update public.profiles set fake_spend_total = fake_spend_total + v_price where id = uid;
      insert into public.purchases (buyer_id, product_id, seed_ref, kind, fake_expense)
        values (uid, v_product, v_seed, 'fake', v_price);
      insert into public.ledger (profile_id, type, delta, usd, note)
        values (uid, 'fake_expense', 0, v_price, 'Fake-bought a fake product');
    end if;
  end loop;

  select wish_balance, fake_spend_total into v_balance, v_spend
    from public.profiles where id = uid;
  return jsonb_build_object('wish_balance', v_balance, 'fake_spend_total', v_spend);
end;
$$;

-- Subscribe to premium: 'monthly' ($10, +1 month) or 'yearly' ($100, +1 year).
create or replace function public.subscribe(plan text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  v_until timestamptz;
  v_usd numeric;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if plan not in ('monthly', 'yearly') then raise exception 'invalid_plan'; end if;

  if plan = 'monthly' then
    v_until := now() + interval '1 month';
    v_usd := 10;
  else
    v_until := now() + interval '1 year';
    v_usd := 100;
  end if;

  update public.profiles
    set is_premium = true, premium_plan = plan, premium_until = v_until
    where id = uid;

  insert into public.ledger (profile_id, type, delta, usd, note)
    values (uid, 'subscription', 0, v_usd, 'Premium subscription (simulated): ' || plan);

  return jsonb_build_object('is_premium', true, 'premium_plan', plan, 'premium_until', v_until);
end;
$$;

-- List a product. Rejects kind='real' unless the caller is premium.
create or replace function public.list_product(
  p_name text,
  p_category text,
  p_tag text,
  p_emoji text,
  p_bg text,
  p_description text,
  p_kind text,
  p_price_usd numeric
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  v_premium boolean;
  v_id uuid;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if p_kind not in ('fake', 'real') then raise exception 'invalid_kind'; end if;

  select is_premium into v_premium from public.profiles where id = uid;
  if p_kind = 'real' and not coalesce(v_premium, false) then
    raise exception 'premium_required_for_real';
  end if;

  insert into public.products
    (seller_id, name, category, tag, emoji, bg, description, kind, price_usd)
  values
    (uid, p_name, p_category, coalesce(nullif(p_tag, ''), 'community'),
     coalesce(nullif(p_emoji, ''), '📦'), coalesce(nullif(p_bg, ''), '#E9E2FB'),
     p_description, p_kind, p_price_usd)
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function public.buy_credits(numeric) to authenticated;
grant execute on function public.fake_buy(jsonb) to authenticated;
grant execute on function public.subscribe(text) to authenticated;
grant execute on function public.list_product(text, text, text, text, text, text, text, numeric) to authenticated;
