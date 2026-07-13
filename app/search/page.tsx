'use client'
import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, PRODUCTS, TAG_META } from '@/lib/data'
import { priceToNumber } from '@/lib/format'
import { ProductCard } from '@/components/product/ProductCard'
import { CatalogCard } from '@/components/product/CatalogCard'
import { fetchCommunityProducts, type CatalogProduct } from '@/lib/products'
import type { Tag } from '@/lib/types'

const TAG_KEYS = Object.keys(TAG_META) as Tag[]
const MAX_PRICE = 200

export default function SearchPage() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [tag, setTag] = useState<Tag | 'All'>('All')
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE)
  const [community, setCommunity] = useState<CatalogProduct[]>([])

  useEffect(() => {
    fetchCommunityProducts().then(setCommunity)
  }, [])

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return PRODUCTS.filter((p) => {
      if (needle && !`${p.name} ${p.creator} ${p.cat}`.toLowerCase().includes(needle)) return false
      if (cat !== 'All' && p.cat !== cat) return false
      if (tag !== 'All' && p.tag !== tag) return false
      if (priceToNumber(p.price) > maxPrice) return false
      return true
    })
  }, [q, cat, tag, maxPrice])

  const communityResults = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return community.filter((p) => {
      if (needle && !`${p.name} ${p.creator} ${p.category}`.toLowerCase().includes(needle)) return false
      if (cat !== 'All' && p.category !== cat) return false
      if (tag !== 'All' && p.tag !== tag) return false
      if (p.priceUsd > maxPrice) return false
      return true
    })
  }, [community, q, cat, tag, maxPrice])

  const total = results.length + communityResults.length

  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">🔍 Search</h2>
        <span className="font-mono text-[11px] text-ink-faint">{total} RESULTS</span>
      </div>

      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search products, creators, categories…"
        aria-label="Search"
        className="glass mb-3 w-full rounded-xl px-4 py-3 text-sm outline-none"
      />

      <div className="mb-2 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${c === cat ? 'bg-ink text-paper' : 'glass text-ink-soft'}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          onClick={() => setTag('All')}
          className={`rounded-full px-3 py-1.5 font-mono text-[10px] font-bold transition ${tag === 'All' ? 'bg-ink text-paper' : 'glass text-ink-soft'}`}
        >
          ALL TAGS
        </button>
        {TAG_KEYS.map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            className="rounded-full px-3 py-1.5 font-mono text-[10px] font-bold text-white transition"
            style={{ background: tag === t ? TAG_META[t].color : 'color-mix(in srgb, ' + TAG_META[t].color + ' 55%, transparent)' }}
          >
            {TAG_META[t].label}
          </button>
        ))}
      </div>

      <div className="mb-5 flex items-center gap-3">
        <span className="font-mono text-[11px] text-ink-faint">MAX PRICE</span>
        <input type="range" min={10} max={MAX_PRICE} step={5} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="flex-1 accent-intent" />
        <span className="min-w-[48px] text-right font-mono text-[13px] font-bold">${maxPrice}</span>
      </div>

      {total === 0 ? (
        <div className="glass rounded-2xl px-4 py-16 text-center text-sm text-ink-faint">
          No matches. Try widening the price range or clearing a filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {communityResults.map((p) => (
            <CatalogCard key={p.key} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
