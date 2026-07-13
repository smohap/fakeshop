'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/context/AuthProvider'
import { CREDITS_PER_USD, MIN_CREDIT_PURCHASE_USD } from '@/lib/credits'
import { formatCoins } from '@/lib/format'
import { Glass } from '@/components/ui/Glass'

export function BuyCredits({ onBought }: { onBought?: () => void }) {
  const { refreshProfile } = useAuth()
  const [usd, setUsd] = useState<number>(MIN_CREDIT_PURCHASE_USD)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const valid = usd >= MIN_CREDIT_PURCHASE_USD
  const preview = valid ? Math.round(usd * CREDITS_PER_USD) : 0

  async function buy() {
    setError(null)
    if (!valid) {
      setError(`Minimum purchase is $${MIN_CREDIT_PURCHASE_USD}.`)
      return
    }
    setBusy(true)
    const { error } = await createClient().rpc('buy_credits', { usd })
    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    await refreshProfile()
    onBought?.()
  }

  return (
    <Glass padded>
      <h3 className="font-display text-[15px] font-bold">Buy Wish credits</h3>
      <p className="mb-3 mt-1 text-xs text-ink-soft">
        {formatCoins(CREDITS_PER_USD)} credits per $1, ${MIN_CREDIT_PURCHASE_USD} minimum. Payment is{' '}
        <strong>simulated</strong> — no card is charged.
      </p>

      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">
        Amount (USD)
      </label>
      <div className="flex items-center gap-2">
        <span className="font-mono text-lg font-bold">$</span>
        <input
          type="number"
          min={MIN_CREDIT_PURCHASE_USD}
          step={1}
          value={usd}
          onChange={(e) => setUsd(Number(e.target.value))}
          className="w-28 rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
        />
        <span className="text-[13px] text-ink-soft">
          → <strong className="text-intent-dark">{formatCoins(preview)}</strong> credits
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-[12px] font-semibold text-tag-crowd">
          {error}
        </p>
      )}

      <button
        onClick={buy}
        disabled={busy || !valid}
        className="mt-3 w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
      >
        {busy ? 'Processing…' : `Buy ${formatCoins(preview)} credits (simulated)`}
      </button>
      <div className="mt-2 font-mono text-[10px] text-ink-faint">
        🔒 SIMULATED CHARGE · NO REAL MONEY MOVES · CREDITS NEVER CONVERT BACK TO CASH
      </div>
    </Glass>
  )
}
