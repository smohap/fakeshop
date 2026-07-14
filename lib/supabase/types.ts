/** Row shapes mirroring the Postgres schema in supabase/migrations/0001_init.sql. */

export type ProductKind = 'fake' | 'real'
export type PremiumPlan = 'monthly' | 'yearly'
export type LedgerType = 'credit_purchase' | 'credit_spend' | 'fake_expense' | 'subscription'

export interface Profile {
  id: string
  email: string | null
  display_name: string | null
  phone: string | null
  address_line1: string | null
  address_line2: string | null
  city: string | null
  region: string | null
  postal_code: string | null
  country: string | null
  wish_balance: number
  fake_spend_total: number
  is_premium: boolean
  premium_plan: PremiumPlan | null
  premium_until: string | null
  is_admin: boolean
  created_at: string
}

/** Singleton economy config (app_config), editable by admins. */
export interface AppConfig {
  id: number
  default_wc: number
  credits_per_usd: number
  premium_monthly_usd: number
  premium_yearly_usd: number
  updated_at: string
}

/** Row returned by the admin_list_users RPC (a subset of Profile). */
export interface AdminUserRow {
  id: string
  email: string | null
  display_name: string | null
  wish_balance: number
  is_premium: boolean
  premium_plan: PremiumPlan | null
  premium_until: string | null
  is_admin: boolean
  created_at: string
}

/** Fields a user may edit on their own profile (matches the column grants). */
export type ProfileEditable = Pick<
  Profile,
  | 'display_name'
  | 'phone'
  | 'address_line1'
  | 'address_line2'
  | 'city'
  | 'region'
  | 'postal_code'
  | 'country'
>

export interface ProductRow {
  id: string
  seller_id: string
  name: string
  category: string | null
  tag: string | null
  emoji: string | null
  bg: string | null
  description: string | null
  kind: ProductKind
  price_usd: number
  created_at: string
}

export interface LedgerRow {
  id: string
  profile_id: string
  type: LedgerType
  delta: number
  usd: number
  note: string | null
  created_at: string
}

export interface PurchaseRow {
  id: string
  buyer_id: string
  product_id: string | null
  seed_ref: number | null
  kind: ProductKind | null
  credits_spent: number
  fake_expense: number
  created_at: string
}

/** Item shape passed to the fake_buy RPC. */
export interface FakeBuyItem {
  kind: ProductKind
  price_usd: number
  product_id?: string | null
  seed_ref?: number | null
}
