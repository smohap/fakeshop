'use client'
import { useAppStore } from '@/context/AppStore'
import { shoppingPersonality, intentScore } from '@/lib/insights'
import { PRODUCTS } from '@/lib/data'
import { VOTES } from '@/components/product/VoteRow'
import { Glass } from '@/components/ui/Glass'

export default function MePage() {
  const { savedTotal, wishlist, votes, enteredDrops } = useAppStore()
  const persona = shoppingPersonality(votes, savedTotal, wishlist.length)
  const score = intentScore(votes, savedTotal, wishlist.length)

  const voteLabel = (k: string) => VOTES.find((v) => v.k === k)?.label ?? k
  const recentVotes = Object.entries(votes).slice(-5).reverse()

  const stats = [
    { label: 'Money "saved"', value: `$${savedTotal.toLocaleString('en-US')}`, note: '100% guilt-free' },
    { label: 'Items wishlisted', value: String(wishlist.length), note: 'saved for later' },
    { label: 'Drops entered', value: String(enteredDrops.length), note: 'fingers crossed' },
    { label: 'Intent score', value: String(score), note: 'out of 100' },
  ]

  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">👤 Your Fake Orders</h2>
        <span className="font-mono text-[11px] text-ink-faint">SHOPPER DASHBOARD</span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Glass key={s.label} padded>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">{s.label}</div>
            <div className="font-display text-2xl font-extrabold">{s.value}</div>
            <div className="mt-1 font-mono text-[11px] text-intent-dark">{s.note}</div>
          </Glass>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Glass padded>
          <div className="mb-1 font-mono text-[10px] uppercase tracking-wide text-ink-faint">Shopping personality</div>
          <div className="font-display text-2xl font-extrabold text-intent-dark">{persona.title}</div>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{persona.blurb}</p>
        </Glass>

        <Glass padded>
          <div className="mb-3 font-mono text-[10px] uppercase tracking-wide text-ink-faint">Recent intent signals</div>
          {recentVotes.length === 0 ? (
            <p className="text-[13px] text-ink-faint">
              You haven&apos;t voted on anything yet. Open a product and tell creators what you think.
            </p>
          ) : (
            <ul className="space-y-2">
              {recentVotes.map(([pid, v]) => {
                const p = PRODUCTS.find((x) => x.id === Number(pid))
                return (
                  <li key={pid} className="flex items-center justify-between text-[13px]">
                    <span>{p?.emoji} {p?.name ?? `Product ${pid}`}</span>
                    <span className="font-mono text-[11px] text-ink-soft">{voteLabel(v)}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </Glass>
      </div>
    </div>
  )
}
