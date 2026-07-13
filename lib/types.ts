import type { ProductKind } from './supabase/types'

export type Tag = 'real' | 'prototype' | 'ai' | 'design' | 'crowd' | 'community'

export type Stage =
  | 'Idea'
  | 'Sketch'
  | 'Prototype'
  | 'Testing'
  | 'Manufacturing'
  | 'Released'

export interface Product {
  id: number
  name: string
  cat: string
  tag: Tag
  price: string
  intent: number
  emoji: string
  bg: string
  creator: string
  stage: Stage
}

export interface Drop {
  id: number
  name: string
  creator: string
  emoji: string
  bg: string
  price: number
  winners: number
  entries: number
}

export interface Transaction {
  desc: string
  meta: string
  amt: string
  cls: 'pos' | 'neg' | 'real'
}

export interface CartItem {
  name: string
  emoji: string
  price: string
  tag: Tag
  /** 'real' debits credits at checkout; 'fake' adds to fake-spend. Defaults from tag. */
  kind?: ProductKind
  /** Numeric USD price used for credit math; defaults to parsing `price`. */
  priceUsd?: number
  /** DB product id for community items (null/undefined for seed items). */
  productId?: string
  /** Seed catalogue id from lib/data.ts (for seed items). */
  seedRef?: number
}

export interface TagMeta {
  label: string
  color: string
}
