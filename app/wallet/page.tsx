'use client'
import { useState } from 'react'
import { TOPUPS } from '@/lib/data'
import { formatCoins } from '@/lib/format'
import { useAppStore } from '@/context/AppStore'
import { Glass } from '@/components/ui/Glass'

export default function WalletPage() {
  const { wallet, transactions, topUp, setDailyLimit } = useAppStore()
  const [limitDraft, setLimitDraft] = useState(wallet.dailyLimit)

  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">💳 WishCard</h2>
        <span className="font-mono text-[11px] text-ink-faint">PLATFORM-LOCKED BALANCE</span>
      </div>

      <div className="grid gap-7 md:grid-cols-[340px_1fr]">
        <div>
          <div
            className="relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-white"
            style={{ aspectRatio: '1.586', background: 'linear-gradient(135deg,#1B2320 0%, #14181A 55%, #217A3C 130%)' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-display text-sm font-black">WishCard</div>
                <div className="mt-1 inline-block rounded-lg border border-white/30 px-1.5 py-0.5 font-mono text-[8.5px] opacity-70">
                  WISHMART ONLY
                </div>
              </div>
              <div className="text-xl">💳</div>
            </div>
            <div>
              <div className="font-mono text-[9px] opacity-60">AVAILABLE BALANCE</div>
              <div className="font-display text-3xl font-extrabold">{formatCoins(wallet.balance)} WC</div>
            </div>
            <div className="flex items-end justify-between font-mono text-[9px] opacity-70">
              <span className="tracking-widest">•••• •••• •••• 4471</span>
              <span>DAILY LIMIT: {formatCoins(wallet.dailyLimit)} WC</span>
            </div>
          </div>

          <Glass padded className="mt-4">
            <h4 className="font-display text-[13px] font-bold">Spending limit</h4>
            <p className="mb-3 mt-1 text-[11.5px] text-ink-soft">
              Caps how many WishCoins can leave this card per day. Applies to Demand Drop entries only — browsing and fake
              purchases are always free.
            </p>
            <div className="flex items-center gap-2.5">
              <input
                type="range"
                min={100}
                max={5000}
                step={100}
                value={limitDraft}
                onChange={(e) => setLimitDraft(Number(e.target.value))}
                className="flex-1 accent-intent"
              />
              <span className="min-w-[70px] text-right font-mono text-[13px] font-bold">{formatCoins(limitDraft)} WC/day</span>
            </div>
            <button
              onClick={() => setDailyLimit(limitDraft)}
              className="mt-3 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs font-bold transition hover:brightness-95"
            >
              Save spending limit
            </button>
          </Glass>
        </div>

        <div>
          <h3 className="font-display text-[15px] font-bold">Top up WishCoins</h3>
          <p className="mb-3.5 mt-1 text-xs text-ink-soft">
            A small (mocked) real-money fee converts to WishCoins. This is the only step that would ever touch a real card —
            here it&apos;s simulated, nothing is charged.
          </p>
          <div className="mb-3 grid grid-cols-3 gap-2.5">
            {TOPUPS.map((t) => (
              <Glass key={t.coins} padded className="text-center">
                <div className="font-display text-base font-extrabold">
                  {formatCoins(t.coins)}
                  <small className="block font-mono text-[9px] font-normal text-ink-faint">WISHCOINS</small>
                </div>
                <div className="my-2 font-mono text-[11px] text-intent-dark">{t.real} real charge</div>
                <button
                  onClick={() => topUp(t.coins, t.real)}
                  className="w-full rounded-lg bg-ink px-2 py-1.5 text-[11.5px] font-bold text-paper transition hover:bg-intent-dark"
                >
                  Buy
                </button>
              </Glass>
            ))}
          </div>
          <div className="mb-5 font-mono text-[10px] text-ink-faint">
            🔒 SIMULATED CHARGE · WISHCOINS NEVER CONVERT BACK TO CASH · NO REAL MONEY MOVES
          </div>

          <h3 className="mb-3 font-display text-[15px] font-bold">Recent activity</h3>
          <Glass className="overflow-hidden">
            {transactions.map((t, i) => (
              <div key={i} className="flex items-center justify-between border-b border-line px-4 py-3 text-[12.5px] last:border-b-0">
                <div>
                  <div>{t.desc}</div>
                  <div className="font-mono text-[10px] text-ink-faint">{t.meta}</div>
                </div>
                <div
                  className={`font-mono text-[12.5px] font-bold ${
                    t.cls === 'pos' ? 'text-intent-dark' : t.cls === 'real' ? 'text-tag-crowd' : 'text-ink-soft'
                  }`}
                >
                  {t.amt}
                </div>
              </div>
            ))}
          </Glass>
        </div>
      </div>
    </div>
  )
}
