'use client'
import { useState } from 'react'
import { useAppStore } from '@/context/AppStore'
import { dropOdds } from '@/lib/format'
import { Glass } from '@/components/ui/Glass'
import type { Drop } from '@/lib/types'

export function DropCard({ drop }: { drop: Drop }) {
  const { enterDrop, hasEntered } = useAppStore()
  const [entries, setEntries] = useState(drop.entries)
  const [msg, setMsg] = useState<string | null>(null)
  const entered = hasEntered(drop.id)

  function onEnter() {
    const r = enterDrop(drop)
    if (r.ok) {
      setEntries((e) => e + 1)
      setMsg(null)
    } else if (r.reason === 'balance') {
      setMsg('Not enough WishCoins — top up on the Wallet tab.')
    } else {
      setMsg('Entry exceeds your daily limit — raise it on the Wallet tab.')
    }
  }

  return (
    <Glass className="flex flex-col overflow-hidden">
      <div className="relative flex h-36 items-center justify-center text-4xl" style={{ background: drop.bg }}>
        <span className="absolute left-2.5 top-2.5 rounded-lg bg-ink px-2 py-1 font-mono text-[9px] font-bold text-paper">PREMIUM</span>
        <span className="absolute right-2.5 top-2.5 rounded-lg bg-intent px-2 py-1 font-mono text-[9px] font-bold text-white">
          {drop.winners} WINNERS
        </span>
        {drop.emoji}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-sm font-bold">{drop.name}</div>
        <div className="font-mono text-[10.5px] text-ink-faint">by {drop.creator} · ✅ Real Product</div>
        <div className="flex items-center justify-between">
          <div className="font-mono text-sm font-bold">
            {drop.price} WC <small className="font-normal text-ink-faint">PER ENTRY</small>
          </div>
          <div className="font-mono text-[10px] text-ink-faint">{entries.toLocaleString('en-US')} entered</div>
        </div>
        <div className="rounded-lg bg-paper px-2 py-1.5 font-mono text-[10px] text-ink-soft">
          Odds ≈ {dropOdds(drop.winners, entries)}% · winners announced when the window closes
        </div>
        {msg && <div className="font-mono text-[10.5px] text-tag-crowd">{msg}</div>}
        <button
          onClick={onEnter}
          disabled={entered}
          className={`mt-1 rounded-xl px-3 py-2.5 text-[12.5px] font-bold transition ${
            entered ? 'cursor-default bg-intent-tint text-intent-dark' : 'bg-ink text-paper hover:bg-intent-dark'
          }`}
        >
          {entered ? '✓ Entered — good luck' : 'Enter with WishCoins'}
        </button>
      </div>
    </Glass>
  )
}
