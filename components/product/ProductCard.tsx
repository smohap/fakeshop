'use client'
import Link from 'next/link'
import { useAppStore } from '@/context/AppStore'
import { Tag } from '@/components/ui/Tag'
import { IntentMeter } from '@/components/ui/IntentMeter'
import { classifySeedKind, creditsToSpend } from '@/lib/credits'
import { priceToNumber } from '@/lib/format'
import type { Product } from '@/lib/types'

export function ProductCard({ product: p }: { product: Product }) {
  const { addToCart, openDrawer, toggleWishlist, isWished } = useAppStore()
  const wished = isWished(p.id)
  const kind = classifySeedKind(p.tag)
  const priceUsd = priceToNumber(p.price)
  const ctaLabel = kind === 'real' ? `Fake-buy · ${creditsToSpend(priceUsd)} cr` : 'Fake-buy · free'

  return (
    <Link
      href={`/product/${p.id}`}
      className="glass group flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:brightness-105"
    >
      <div className="relative flex h-32 items-center justify-center text-4xl" style={{ background: p.bg }}>
        <Tag tag={p.tag} className="absolute left-2 top-2" />
        <button
          onClick={(e) => {
            e.preventDefault()
            toggleWishlist(p.id)
          }}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-sm text-rose-500"
        >
          {wished ? '❤' : '♡'}
        </button>
        <span className="drop-shadow-sm">{p.emoji}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">
          {p.cat} · by {p.creator}
        </div>
        <div className="text-sm font-bold leading-tight">{p.name}</div>
        <div className="font-mono text-xs text-ink-soft">Expected {p.price}</div>
        <div className="mt-auto">
          <IntentMeter value={p.intent} />
        </div>
        <button
          onClick={(e) => {
            e.preventDefault()
            addToCart({ name: p.name, emoji: p.emoji, price: p.price, tag: p.tag, kind, priceUsd, seedRef: p.id })
            openDrawer()
          }}
          className="mt-1 w-full rounded-xl bg-ink px-3 py-2 text-xs font-bold text-paper transition hover:bg-intent-dark"
        >
          {ctaLabel}
        </button>
      </div>
    </Link>
  )
}
