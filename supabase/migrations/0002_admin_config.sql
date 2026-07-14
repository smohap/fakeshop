-- WishMart — Admin subsystem & config-driven economy
-- Migration 0002: app_config singleton, profiles.is_admin, admin RPCs, and
-- rewrites of the money functions to read their constants from app_config.
--
-- Run AFTER 0001 in the Supabase SQL editor (or `supabase db push`). Idempotent
-- enough to re-run during development.
--
-- What changes vs 0001:
--   * The hard-coded economy constants (5000 starting credits, 2000 credits/$1,
--     $10/$100 premium) move into a single-row `app_config` table that an admin
--     can edit at runtime. handle_new_user / buy_credits / subscribe now read it.
--   * `profiles.is_admin` gates a set of SECURITY DEFINER admin RPCs.
--   * The seeded super-admin is siddhartha.mohapatra@gmail.com.

-- ---------------------------------------------------------------------------
-- app_config: a single editable row (id is pinned to 1) holding the economy.
-- ---------------------------------------------------------------------------

create table if not exists public.app_config (
  id int primary key default 1 check (id = 1),
  default_wc int not null default 5000,          -- starting Wish credits
  credits_per_usd int not null default 2000,     -- credits granted per $1
  premium_monthly_usd numeric not null default 10,
  premium_yearly_usd numeric not null default 100,
  updated_at timestamptz not null default now()
);

-- Seed the singleton (5000, 2000, 10, 100). No-op if it already exists.
insert into public.app_config (id, default_wc, credits_per_usd, premium_monthly_usd, premium_yearly_usd)
  values (1, 5000, 2000, 10, 100)
  on conflict (id) do nothing;

-- Public read; writes flow only through admin_update_config (SECURITY DEFINER).
alter table public.app_config enable row level security;

drop policy if exists app_config_select_all on public.app_config;
create policy app_config_select_all on public.app_config
  for select using (true);

revoke all on public.app_config from anon, authenticated;
grant select on public.app_config to anon, authenticated;

-- ---------------------------------------------------------------------------
-- profiles.is_admin — gate for the admin subsystem.
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- Seed the super-admin (works whether or not the profile row already exists).
update public.profiles
  set is_admin = true
  where email = 'siddhartha.mohapatra@gmail.com';

-- ---------------------------------------------------------------------------
-- New-user trigger: read the starting balance from app_config, and auto-grant
-- admin to the seeded super-admin email on first sign-up.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_default_wc int;
begin
  select default_wc into v_default_wc from public.app_config where id = 1;

  insert into public.profiles (id, email, display_name, wish_balance, is_admin)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(v_default_wc, 5000),
    new.email = 'siddhartha.mohapatra@gmail.com'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- is_admin(): does the current caller have the admin flag? SECURITY DEFINER so
-- it can read the profiles row regardless of RLS.
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  v_admin boolean;
begin
  if uid is null then return false; end if;
  select is_admin into v_admin from public.profiles where id = uid;
  return coalesce(v_admin, false);
end;
$$;

grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Rewrite money RPCs to read constants from app_config.
-- ---------------------------------------------------------------------------

-- Buy credits: usd >= 5, adds usd * credits_per_usd credits.
create or replace function public.buy_credits(usd numeric)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  v_rate int;
  v_credits int;
  v_balance int;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  if usd < 5 then raise exception 'min_purchase_5'; end if;

  select credits_per_usd into v_rate from public.app_config where id = 1;
  v_credits := round(usd * coalesce(v_rate, 2000));
  update public.profiles
    set wish_balance = wish_balance + v_credits
    where id = uid
    returning wish_balance into v_balance;

  insert into public.ledger (profile_id, type, delta, usd, note)
    values (uid, 'credit_purchase', v_credits, usd, 'Bought Wish credits (simulated)');

  return jsonb_build_object('wish_balance', v_balance, 'added', v_credits);
end;
$$;

-- Subscribe to premium: 'monthly' (+1 month) or 'yearly' (+1 year); the ledger
-- USD amount is read from app_config.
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
    select premium_monthly_usd into v_usd from public.app_config where id = 1;
  else
    v_until := now() + interval '1 year';
    select premium_yearly_usd into v_usd from public.app_config where id = 1;
  end if;

  update public.profiles
    set is_premium = true, premium_plan = plan, premium_until = v_until
    where id = uid;

  insert into public.ledger (profile_id, type, delta, usd, note)
    values (uid, 'subscription', 0, coalesce(v_usd, 0), 'Premium subscription (simulated): ' || plan);

  return jsonb_build_object('is_premium', true, 'premium_plan', plan, 'premium_until', v_until);
end;
$$;

-- ---------------------------------------------------------------------------
-- Admin RPCs — every one re-checks is_admin() and raises 'not_authorized'
-- otherwise. SECURITY DEFINER so an admin can act on other users' rows.
-- ---------------------------------------------------------------------------

-- Update the economy config. Null args leave the existing value untouched.
create or replace function public.admin_update_config(
  p_default_wc int default null,
  p_credits_per_usd int default null,
  p_premium_monthly_usd numeric default null,
  p_premium_yearly_usd numeric default null
)
returns public.app_config
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_row public.app_config;
begin
  if not public.is_admin() then raise exception 'not_authorized'; end if;

  update public.app_config set
    default_wc          = coalesce(p_default_wc, default_wc),
    credits_per_usd     = coalesce(p_credits_per_usd, credits_per_usd),
    premium_monthly_usd = coalesce(p_premium_monthly_usd, premium_monthly_usd),
    premium_yearly_usd  = coalesce(p_premium_yearly_usd, premium_yearly_usd),
    updated_at          = now()
  where id = 1
  returning * into v_row;

  return v_row;
end;
$$;

-- Grant or revoke premium for a user. Granting sets a matching expiry; revoking
-- clears plan/expiry.
create or replace function public.admin_set_premium(
  p_uid uuid,
  p_premium boolean,
  p_plan text default 'monthly'
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then raise exception 'not_authorized'; end if;

  if p_premium then
    if p_plan not in ('monthly', 'yearly') then raise exception 'invalid_plan'; end if;
    update public.profiles set
      is_premium = true,
      premium_plan = p_plan,
      premium_until = now() + (case when p_plan = 'yearly' then interval '1 year' else interval '1 month' end)
    where id = p_uid;
  else
    update public.profiles set
      is_premium = false, premium_plan = null, premium_until = null
    where id = p_uid;
  end if;
end;
$$;

-- List every user for the admin dashboard. RLS keeps normal users scoped to
-- their own profiles row, so admins read the full table through this RPC.
create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  display_name text,
  wish_balance int,
  is_premium boolean,
  premium_plan text,
  premium_until timestamptz,
  is_admin boolean,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then raise exception 'not_authorized'; end if;
  return query
    select p.id, p.email, p.display_name, p.wish_balance, p.is_premium,
           p.premium_plan, p.premium_until, p.is_admin, p.created_at
    from public.profiles p
    order by p.created_at desc;
end;
$$;

-- Delete any product listing.
create or replace function public.admin_delete_product(p_pid uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then raise exception 'not_authorized'; end if;
  delete from public.products where id = p_pid;
end;
$$;

-- Grant or revoke the admin flag for a user.
create or replace function public.admin_set_admin(p_uid uuid, p_is_admin boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then raise exception 'not_authorized'; end if;
  update public.profiles set is_admin = p_is_admin where id = p_uid;
end;
$$;

grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_update_config(int, int, numeric, numeric) to authenticated;
grant execute on function public.admin_set_premium(uuid, boolean, text) to authenticated;
grant execute on function public.admin_delete_product(uuid) to authenticated;
grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;
