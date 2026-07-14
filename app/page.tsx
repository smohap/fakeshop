'use client'
import { useEffect, useState } from 'react'
import { CATEGORIES, PRODUCTS } from '@/lib/data'
import { ProductCard } from '@/components/product/ProductCard'
import { CatalogCard } from '@/components/product/CatalogCard'
import { useAppStore } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'
import { fetchCommunityProducts, type CatalogProduct } from '@/lib/products'
import type { Product } from '@/lib/types'

export default function HomePage() {
  const [activeCat, setActiveCat] = useState('All')
  const { fakeSpendTotal } = useAppStore()
  const { user, authDisabled, signInWithGoogle, openAuth } = useAuth()
  const [community, setCommunity] = useState<CatalogProduct[]>([])

  useEffect(() => {
    fetchCommunityProducts().then(setCommunity)
  }, [])

  const filtered = activeCat === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.cat === activeCat)
  const wanted = [...filtered].sort((a, b) => b.intent - a.intent).slice(0, 8)
  const fresh = filtered.filter((p) => p.stage === 'Sketch' || p.stage === 'Idea').slice(0, 8)
  const communityShown =
    activeCat === 'All' ? community : community.filter((p) => p.category === activeCat)

  const showSignInHero = !authDisabled && !user

  return (
    <div className="animate-fadeup space-y-2">
      {showSignInHero && (
        <section className="glass-strong mt-2 flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold">Join WishMart free</h2>
            <p className="mt-1 max-w-md text-[13px] text-ink-soft">
              Sign in to get <strong className="text-intent-dark">5,000 Wish credits</strong>, save
              wishlists, checkout, go premium, and sell your own concepts.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              onClick={signInWithGoogle}
              className="flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-bold transition hover:brightness-95"
            >
              <span aria-hidden className="font-display font-black">G</span> Continue with Google
            </button>
            <button
              onClick={() => openAuth()}
              className="rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark"
            >
              Sign in / Sign up
            </button>
          </div>
        </section>
      )}

      <p className="px-1 pt-2 font-mono text-[11px] text-ink-soft">
        You&apos;ve &quot;spent&quot;{' '}
        <strong className="text-intent-dark">
          ${Math.round(fakeSpendTotal).toLocaleString('en-US')}
        </strong>{' '}
        and saved every cent of it — 100% guilt-free.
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

      {communityShown.length > 0 && (
        <section>
          <div className="mb-3 mt-6 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-extrabold">🎨 From the Community</h2>
            <span className="font-mono text-[11px] text-ink-faint">LISTED BY SHOPPERS</span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {communityShown.map((p) => (
              <CatalogCard key={p.key} product={p} />
            ))}
          </div>
        </section>
      )}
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
