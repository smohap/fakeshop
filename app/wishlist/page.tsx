'use client'
import { useState } from 'react'
import { EVENT_LISTS, PRODUCTS } from '@/lib/data'
import { useAppStore } from '@/context/AppStore'
import { ProductCard } from '@/components/product/ProductCard'

export default function WishlistPage() {
  const { wishlist } = useAppStore()
  const [list, setList] = useState('All')

  const saved = PRODUCTS.filter((p) => wishlist.includes(p.id))

  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">♡ Wishlist</h2>
        <span className="font-mono text-[11px] text-ink-faint">{saved.length} SAVED</span>
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {EVENT_LISTS.map((e) => (
          <button
            key={e}
            onClick={() => setList(e)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              e === list ? 'bg-ink text-paper' : 'glass text-ink-soft'
            }`}
          >
            {e}
          </button>
        ))}
      </div>

      {saved.length === 0 ? (
        <div className="glass rounded-2xl px-4 py-16 text-center text-sm text-ink-faint">
          Nothing saved yet — tap ♡ on any product to add it here.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
