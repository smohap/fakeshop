'use client'
import Link from 'next/link'
import { useAppStore } from '@/context/AppStore'
import { Tag } from '@/components/ui/Tag'
import { IntentMeter } from '@/components/ui/IntentMeter'
import { creditsToSpend } from '@/lib/credits'
import type { CatalogProduct } from '@/lib/products'

/** Card for community (DB) products — buys via productId + kind. */
export function CatalogCard({ product: p }: { product: CatalogProduct }) {
  const { addToCart, openDrawer } = useAppStore()
  const ctaLabel = p.kind === 'real' ? `Fake-buy · ${creditsToSpend(p.priceUsd)} cr` : 'Fake-buy · free'

  return (
    <Link
      href={p.href}
      className="glass group flex flex-col overflow-hidden rounded-2xl transition hover:-translate-y-1 hover:brightness-105"
    >
      <div className="relative flex h-32 items-center justify-center text-4xl" style={{ background: p.bg }}>
        <Tag tag={p.tag} className="absolute left-2 top-2" />
        <span className="drop-shadow-sm">{p.emoji}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">
          {p.category} · by {p.creator}
        </div>
        <div className="text-sm font-bold leading-tight">{p.name}</div>
        <div className="font-mono text-xs text-ink-soft">Expected {p.price}</div>
        <div className="mt-auto">
          <IntentMeter value={p.intent} />
        </div>
        <button
          onClick={(e) => {
            e.preventDefault()
            addToCart({
              name: p.name,
              emoji: p.emoji,
              price: p.price,
              tag: p.tag,
              kind: p.kind,
              priceUsd: p.priceUsd,
              productId: p.productId,
            })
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
