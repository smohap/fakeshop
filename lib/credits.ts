import type { ProductKind } from './supabase/types'
import type { Tag } from './types'

/** Buying credits: 2000 credits per $1, minimum $5. Mirrors the buy_credits RPC. */
export const CREDITS_PER_USD = 2000
export const MIN_CREDIT_PURCHASE_USD = 5

export function creditsForUsd(usd: number): number {
  if (usd < MIN_CREDIT_PURCHASE_USD) {
    throw new Error(`Minimum credit purchase is $${MIN_CREDIT_PURCHASE_USD}`)
  }
  return Math.round(usd * CREDITS_PER_USD)
}

/** Spending: fake-buying a real product debits round(price) credits (1 credit = $1). */
export function creditsToSpend(priceUsd: number): number {
  return Math.round(priceUsd)
}

/**
 * Seed catalogue mapping: a product tagged 'real' behaves as a real product
 * (credit spend); every other tag behaves as a fake product (adds to fake spend).
 */
export function classifySeedKind(tag: Tag): ProductKind {
  return tag === 'real' ? 'real' : 'fake'
}
