'use client'
import { DROPS } from '@/lib/data'
import { DropCard } from '@/components/drops/DropCard'
import { Glass } from '@/components/ui/Glass'

export default function DropsPage() {
  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">🚀 Demand Drops</h2>
        <span className="font-mono text-[11px] text-ink-faint">PREMIUM · REAL PRODUCTS AT STAKE</span>
      </div>

      <Glass padded className="mb-5">
        <p className="text-xs text-ink-soft">
          Sellers list a real product at a WishCoin price to gauge demand. Every entrant helps prove the market — a set
          number of entrants, chosen by the seller, receive the actual product.{' '}
          <strong className="text-ink">No purchase necessary:</strong>{' '}
          <span className="font-bold text-intent-dark">a free daily entry</span> is available without spending WishCoins.
        </p>
      </Glass>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DROPS.map((d) => (
          <DropCard key={d.id} drop={d} />
        ))}
      </div>
    </div>
  )
}
