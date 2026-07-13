'use client'
import { useCallback, useEffect, useState } from 'react'
import { TOPUPS } from '@/lib/data'
import { formatCoins } from '@/lib/format'
import { useAppStore } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Glass } from '@/components/ui/Glass'
import { BuyCredits } from '@/components/wallet/BuyCredits'
import type { LedgerRow } from '@/lib/supabase/types'

const LEDGER_LABEL: Record<LedgerRow['type'], string> = {
  credit_purchase: 'Bought credits',
  credit_spend: 'Spent on a real product',
  fake_expense: 'Fake-bought a fake product',
  subscription: 'Premium subscription',
}

export default function WalletPage() {
  const { wallet, transactions, topUp, setDailyLimit, wishBalance } = useAppStore()
  const { user, authDisabled, openAuth } = useAuth()
  const [limitDraft, setLimitDraft] = useState(wallet.dailyLimit)
  const [ledger, setLedger] = useState<LedgerRow[]>([])

  const reloadLedger = useCallback(async () => {
    if (!user) return
    const { data } = await createClient()
      .from('ledger')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(25)
    setLedger((data as LedgerRow[]) ?? [])
  }, [user])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async data load
    reloadLedger()
  }, [reloadLedger])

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
              <div className="font-display text-3xl font-extrabold">{formatCoins(wishBalance)} credits</div>
            </div>
            <div className="flex items-end justify-between font-mono text-[9px] opacity-70">
              <span className="tracking-widest">•••• •••• •••• 4471</span>
              <span>DAILY LIMIT: {formatCoins(wallet.dailyLimit)}</span>
            </div>
          </div>

          <Glass padded className="mt-4">
            <h4 className="font-display text-[13px] font-bold">Drop spending limit</h4>
            <p className="mb-3 mt-1 text-[11.5px] text-ink-soft">
              Caps how many credits can go to Demand Drop entries per day. Browsing and fake purchases are always free.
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
                aria-label="Daily drop spending limit"
              />
              <span className="min-w-[70px] text-right font-mono text-[13px] font-bold">{formatCoins(limitDraft)}/day</span>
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
          {/* --- Buy credits / demo top-ups / sign-in prompt --- */}
          {authDisabled ? (
            <>
              <h3 className="font-display text-[15px] font-bold">Top up WishCoins</h3>
              <p className="mb-3.5 mt-1 text-xs text-ink-soft">
                Demo mode (no account backend configured). These local tiles simulate top-ups; nothing is charged.
              </p>
              <div className="mb-5 grid grid-cols-3 gap-2.5">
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
            </>
          ) : !user ? (
            <Glass padded className="mb-5 text-center">
              <div className="mb-2 text-3xl">🔐</div>
              <h3 className="font-display text-[15px] font-bold">Sign in to manage credits</h3>
              <p className="mx-auto mt-1 max-w-xs text-xs text-ink-soft">
                Your Wish-credit balance and purchase history live in your account.
              </p>
              <button
                onClick={() => openAuth()}
                className="mt-3 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark"
              >
                Sign in
              </button>
            </Glass>
          ) : (
            <div className="mb-5">
              <BuyCredits onBought={reloadLedger} />
            </div>
          )}

          <h3 className="mb-3 font-display text-[15px] font-bold">Recent activity</h3>
          <Glass className="overflow-hidden">
            {user && !authDisabled ? (
              ledger.length === 0 ? (
                <div className="px-4 py-6 text-center text-[12.5px] text-ink-faint">
                  No activity yet. Buy credits or fake-buy something to get started.
                </div>
              ) : (
                ledger.map((l) => (
                  <div key={l.id} className="flex items-center justify-between border-b border-line px-4 py-3 text-[12.5px] last:border-b-0">
                    <div>
                      <div>{LEDGER_LABEL[l.type]}</div>
                      <div className="font-mono text-[10px] text-ink-faint">{l.note}</div>
                    </div>
                    <div
                      className={`font-mono text-[12.5px] font-bold ${
                        l.delta > 0 ? 'text-intent-dark' : l.delta < 0 ? 'text-ink-soft' : 'text-tag-crowd'
                      }`}
                    >
                      {l.delta !== 0
                        ? `${l.delta > 0 ? '+' : ''}${formatCoins(l.delta)} cr`
                        : `$${Number(l.usd).toFixed(2)}`}
                    </div>
                  </div>
                ))
              )
            ) : (
              transactions.map((t, i) => (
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
              ))
            )}
          </Glass>
        </div>
      </div>
    </div>
  )
}
