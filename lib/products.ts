import { createClient } from './supabase/client'
import { hasSupabaseEnv } from './supabase/env'
import { classifySeedKind } from './credits'
import { priceToNumber } from './format'
import { PRODUCTS } from './data'
import type { Product, Tag } from './types'
import type { ProductKind, ProductRow } from './supabase/types'

/** A browse/buy shape unifying seed catalogue items and community (DB) products. */
export interface CatalogProduct {
  /** Route param + React key. Seed items use their numeric id as a string. */
  key: string
  href: string
  name: string
  category: string
  tag: Tag
  emoji: string
  bg: string
  price: string
  priceUsd: number
  intent: number
  creator: string
  kind: ProductKind
  productId?: string
  seedRef?: number
  source: 'seed' | 'community'
}

export function seedToCatalog(p: Product): CatalogProduct {
  return {
    key: String(p.id),
    href: `/product/${p.id}`,
    name: p.name,
    category: p.cat,
    tag: p.tag,
    emoji: p.emoji,
    bg: p.bg,
    price: p.price,
    priceUsd: priceToNumber(p.price),
    intent: p.intent,
    creator: p.creator,
    kind: classifySeedKind(p.tag),
    seedRef: p.id,
    source: 'seed',
  }
}

const KNOWN_TAGS: Tag[] = ['real', 'prototype', 'ai', 'design', 'crowd', 'community']

export function communityToCatalog(row: ProductRow): CatalogProduct {
  const tag: Tag = KNOWN_TAGS.includes(row.tag as Tag) ? (row.tag as Tag) : 'community'
  const priceUsd = Number(row.price_usd)
  // Deterministic "intent" so cards look alive without random hydration mismatch.
  const intent = 45 + (Math.round(priceUsd) % 50)
  return {
    key: row.id,
    href: `/product/${row.id}`,
    name: row.name,
    category: row.category ?? 'Community',
    tag,
    emoji: row.emoji ?? '📦',
    bg: row.bg ?? '#E9E2FB',
    price: `$${Math.round(priceUsd)}`,
    priceUsd,
    intent,
    creator: 'Community seller',
    kind: row.kind,
    productId: row.id,
    source: 'community',
  }
}

export const SEED_CATALOG: CatalogProduct[] = PRODUCTS.map(seedToCatalog)

/** Fetch community-listed products (empty when Supabase isn't configured). */
export async function fetchCommunityProducts(): Promise<CatalogProduct[]> {
  if (!hasSupabaseEnv) return []
  const { data, error } = await createClient()
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return (data as ProductRow[]).map(communityToCatalog)
}

/** Look up a single community product by id (for the product detail route). */
export async function fetchCommunityProduct(id: string): Promise<CatalogProduct | null> {
  if (!hasSupabaseEnv) return null
  const { data } = await createClient().from('products').select('*').eq('id', id).single()
  return data ? communityToCatalog(data as ProductRow) : null
}
