import type { Drop, Product, Tag, TagMeta, Transaction } from './types'

export const TAG_META: Record<Tag, TagMeta> = {
  real: { label: '✅ Real Product', color: 'var(--color-tag-real)' },
  prototype: { label: '🧪 Prototype', color: 'var(--color-tag-prototype)' },
  ai: { label: '✨ AI Concept', color: 'var(--color-tag-ai)' },
  design: { label: '✏️ Design Sketch', color: 'var(--color-tag-design)' },
  crowd: { label: '🚀 Coming Soon', color: 'var(--color-tag-crowd)' },
  community: { label: '🎨 Community', color: 'var(--color-tag-community)' },
}

export const CATEGORIES = [
  'All',
  'Fashion',
  'Electronics',
  'Home',
  'Jewelry',
  'Shoes',
  'Beauty',
  'Furniture',
  'Food Concepts',
]

export const PRODUCTS: Product[] = [
  { id: 1, name: 'Solar-Weave Field Jacket', cat: 'Fashion', tag: 'prototype', price: '$128', intent: 82, emoji: '🧥', bg: '#F4E3CF', creator: 'Auri Studio', stage: 'Testing' },
  { id: 2, name: 'Glow Halo Pendant', cat: 'Jewelry', tag: 'ai', price: '$64', intent: 71, emoji: '💠', bg: '#E9E2FB', creator: 'Nova Forms', stage: 'Sketch' },
  { id: 3, name: 'Ridgeline Trail Runners', cat: 'Shoes', tag: 'crowd', price: '$139', intent: 91, emoji: '👟', bg: '#FBE1E7', creator: 'Kip & Co', stage: 'Manufacturing' },
  { id: 4, name: 'Modular Balcony Planter', cat: 'Home', tag: 'community', price: '$46', intent: 64, emoji: '🪴', bg: '#FBE1EE', creator: 'The Commons', stage: 'Idea' },
  { id: 5, name: 'Featherlight Desk Lamp', cat: 'Electronics', tag: 'real', price: '$59', intent: 96, emoji: '💡', bg: '#DFF3E4', creator: 'Lumen Co', stage: 'Released' },
  { id: 6, name: 'Cloudmilk Serum Stick', cat: 'Beauty', tag: 'design', price: '$22', intent: 58, emoji: '🧴', bg: '#DDEBFB', creator: 'Bloom Lab', stage: 'Sketch' },
  { id: 7, name: 'Terra Nesting Bowls', cat: 'Home', tag: 'ai', price: '$38', intent: 69, emoji: '🥣', bg: '#E9E2FB', creator: 'Studio Kiln', stage: 'Sketch' },
  { id: 8, name: 'Aero Mesh Backpack', cat: 'Fashion', tag: 'prototype', price: '$97', intent: 88, emoji: '🎒', bg: '#F4E3CF', creator: 'Roam Supply', stage: 'Testing' },
  { id: 9, name: 'Mochi Cloud Mug', cat: 'Food Concepts', tag: 'community', price: '$18', intent: 77, emoji: '☕', bg: '#FBE1EE', creator: 'The Commons', stage: 'Idea' },
  { id: 10, name: 'Orbit Wireless Ring Light', cat: 'Electronics', tag: 'crowd', price: '$74', intent: 85, emoji: '💍', bg: '#FBE1E7', creator: 'Lumen Co', stage: 'Manufacturing' },
  { id: 11, name: 'Driftwood Sunglasses', cat: 'Fashion', tag: 'real', price: '$54', intent: 93, emoji: '🕶️', bg: '#DFF3E4', creator: 'Kip & Co', stage: 'Released' },
  { id: 12, name: 'Petal Fold Umbrella', cat: 'Home', tag: 'design', price: '$41', intent: 52, emoji: '☂️', bg: '#DDEBFB', creator: 'Auri Studio', stage: 'Sketch' },
]

export const DROPS: Drop[] = [
  { id: 1, name: 'Ridgeline Trail Runners', creator: 'Kip & Co', emoji: '👟', bg: '#FBE1E7', price: 450, winners: 5, entries: 1240 },
  { id: 2, name: 'Featherlight Desk Lamp', creator: 'Lumen Co', emoji: '💡', bg: '#DFF3E4', price: 220, winners: 10, entries: 3860 },
  { id: 3, name: 'Orbit Wireless Ring Light', creator: 'Lumen Co', emoji: '💍', bg: '#FBE1E7', price: 300, winners: 3, entries: 960 },
  { id: 4, name: 'Driftwood Sunglasses', creator: 'Kip & Co', emoji: '🕶️', bg: '#DFF3E4', price: 180, winners: 8, entries: 2110 },
]

export const TOPUPS: { coins: number; real: string }[] = [
  { coins: 1000, real: '$0.99' },
  { coins: 2500, real: '$1.99' },
  { coins: 6000, real: '$3.99' },
]

export const SEED_TRANSACTIONS: Transaction[] = [
  { desc: 'WishCoins purchased', meta: 'Card ending 4471', amt: '+1,000 WC', cls: 'pos' },
  { desc: 'Entered "Ridgeline Trail Runners" Drop', meta: 'Demand Drop entry', amt: '-450 WC', cls: 'neg' },
  { desc: 'Real-money top-up', meta: '$1.99 charged', amt: '+2,500 WC', cls: 'real' },
]

export const EVENT_LISTS = [
  'All',
  'Birthday',
  'Wedding',
  'Christmas',
  'Travel',
  'Gaming',
  'Dream House',
]

/* ---------- Creator dashboard data ---------- */
export const WEEK: { d: string; v: number }[] = [
  { d: 'Mon', v: 40 },
  { d: 'Tue', v: 55 },
  { d: 'Wed', v: 48 },
  { d: 'Thu', v: 70 },
  { d: 'Fri', v: 64 },
  { d: 'Sat', v: 88 },
  { d: 'Sun', v: 82 },
]

export const POLL: { q: string; pct: number; color: string }[] = [
  { q: 'Yes, ship it', pct: 74, color: 'var(--color-intent)' },
  { q: 'Only if price drops', pct: 19, color: 'var(--color-tag-prototype)' },
  { q: 'Not for me', pct: 7, color: 'var(--color-tag-crowd)' },
]

export const TOP_CITIES: { city: string; score: number }[] = [
  { city: 'Auckland, NZ', score: 92 },
  { city: 'Melbourne, AU', score: 87 },
  { city: 'Portland, US', score: 81 },
  { city: 'Berlin, DE', score: 76 },
]

/* Deterministic heatmap values (avoid Math.random hydration mismatch) */
export const HEATMAP: number[] = Array.from({ length: 40 }, (_, i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453
  return x - Math.floor(x)
})
