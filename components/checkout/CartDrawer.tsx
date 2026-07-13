'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useAppStore, type ReceiptSummary } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { classifySeedKind, creditsToSpend } from '@/lib/credits'
import { priceToNumber } from '@/lib/format'
import type { FakeBuyItem } from '@/lib/supabase/types'

export function CartDrawer() {
  const { cart, clearCart, drawerOpen, closeDrawer, checkout, showReceipt, wishBalance } =
    useAppStore()
  const { user, authDisabled, openAuth, refreshProfile } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function buildItems(): FakeBuyItem[] {
    return cart.map((i) => ({
      kind: i.kind ?? classifySeedKind(i.tag),
      price_usd: i.priceUsd ?? priceToNumber(i.price),
      product_id: i.productId ?? null,
      seed_ref: i.seedRef ?? null,
    }))
  }

  async function runCheckout() {
    // Demo mode (no Supabase configured): keep the original local behaviour.
    if (authDisabled) {
      const summary = checkout()
      closeDrawer()
      setTimeout(() => showReceipt(summary), 180)
      return
    }

    const items = buildItems()
    const creditsNeeded = items
      .filter((x) => x.kind === 'real')
      .reduce((s, x) => s + creditsToSpend(x.price_usd), 0)
    const fakeAdded = items
      .filter((x) => x.kind === 'fake')
      .reduce((s, x) => s + x.price_usd, 0)

    if (creditsNeeded > wishBalance) {
      setError(
        `This cart needs ${creditsNeeded} credits, but you have ${wishBalance}. Buy more credits to continue.`,
      )
      return
    }

    setBusy(true)
    setError(null)
    const { error } = await createClient().rpc('fake_buy', { items })
    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    await refreshProfile()

    const summary: ReceiptSummary = {
      lines: cart.map((i) => ({ emoji: i.emoji, name: i.name, price: i.price })),
      items: cart.length,
      intentPts: cart.length * 60,
      creditsSpent: creditsNeeded,
      fakeSpendAdded: fakeAdded,
    }
    clearCart()
    closeDrawer()
    setTimeout(() => showReceipt(summary), 180)
  }

  function doCheckout() {
    if (cart.length === 0) return
    setError(null)
    // Checkout requires sign-in (unless Supabase isn't configured — demo mode).
    if (!authDisabled && !user) {
      openAuth(() => runCheckout())
      return
    }
    runCheckout()
  }

  return (
    <>
      <div
        onClick={closeDrawer}
        className={`fixed inset-0 z-[90] bg-black/35 transition-opacity ${
          drawerOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`glass-strong fixed right-0 top-0 z-[91] flex h-full w-[380px] max-w-[92vw] flex-col transition-transform duration-300 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h3 className="font-display text-base font-bold">Your cart</h3>
          <button onClick={closeDrawer} aria-label="Close cart" className="text-xl text-ink-faint">
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {cart.length === 0 ? (
            <div className="px-2 py-10 text-center text-[13px] text-ink-faint">
              Your cart is empty. Add something you&apos;d never actually spend money on.
            </div>
          ) : (
            cart.map((i, idx) => {
              const kind = i.kind ?? classifySeedKind(i.tag)
              const priceUsd = i.priceUsd ?? priceToNumber(i.price)
              return (
                <div key={idx} className="flex gap-3 border-b border-line py-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-paper text-xl">
                    {i.emoji}
                  </div>
                  <div className="flex-1">
                    <b className="block text-[13px]">{i.name}</b>
                    <small className="font-mono text-[10.5px] text-ink-faint">
                      {kind === 'real'
                        ? `${creditsToSpend(priceUsd)} credits`
                        : `${i.price} expected · free`}
                    </small>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="border-t border-line px-5 py-4">
          {error && (
            <div className="mb-3 rounded-lg bg-tag-crowd/10 px-3 py-2 text-[11.5px] font-semibold text-tag-crowd">
              {error}{' '}
              <Link href="/wallet" onClick={closeDrawer} className="underline">
                Buy credits
              </Link>
            </div>
          )}
          <div className="mb-3 text-center font-mono text-[10.5px] text-ink-faint">
            Real products spend credits · fake products are free · $0.00 is ever charged.
          </div>
          <button
            onClick={doCheckout}
            disabled={cart.length === 0 || busy}
            className="w-full rounded-xl bg-ink px-4 py-3 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
          >
            {busy ? 'Processing…' : 'Checkout — $0.00 charged'}
          </button>
        </div>
      </aside>
    </>
  )
}
