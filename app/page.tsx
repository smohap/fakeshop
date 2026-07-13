'use client'
import { useState } from 'react'
import { CATEGORIES, PRODUCTS } from '@/lib/data'
import { ProductCard } from '@/components/product/ProductCard'
import { useAppStore } from '@/context/AppStore'
import type { Product } from '@/lib/types'

export default function HomePage() {
  const [activeCat, setActiveCat] = useState('All')
  const { savedTotal } = useAppStore()

  const filtered = activeCat === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeCat)
  const wanted = [...filtered].sort((a, b) => b.intent - a.intent).slice(0, 8)
  const fresh = filtered.filter((p) => p.stage === 'Sketch' || p.stage === 'Idea').slice(0, 8)

  return (
    <div className="animate-fadeup space-y-2">
      <p className="px-1 pt-2 font-mono text-[11px] text-ink-soft">
        You&apos;ve &quot;spent&quot;{' '}
        <strong className="text-intent-dark">${savedTotal.toLocaleString('en-US')}</strong> and saved
        every cent of it — 100% guilt-free.
      </p>

      <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCat(c)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              c === activeCat ? 'bg-ink text-paper' : 'glass text-ink-soft'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <Rail
        title="🚀 Most Wanted This Week"
        sub="SORTED BY PURCHASE INTENT"
        items={wanted}
        empty="Nothing here yet — try another category."
      />
      <Rail
        title="✨ New Concepts"
        sub="FRESH FROM CREATORS"
        items={fresh}
        empty="No fresh concepts in this category right now."
      />
    </div>
  )
}

function Rail({
  title,
  sub,
  items,
  empty,
}: {
  title: string
  sub: string
  items: Product[]
  empty: string
}) {
  return (
    <section>
      <div className="mb-3 mt-6 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">{title}</h2>
        <span className="font-mono text-[11px] text-ink-faint">{sub}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-ink-faint">{empty}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  )
}
