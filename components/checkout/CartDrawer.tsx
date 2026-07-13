'use client'
import { useAppStore } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'

export function CartDrawer() {
  const { cart, drawerOpen, closeDrawer, checkout, showReceipt } = useAppStore()
  const { user, authDisabled, openAuth } = useAuth()

  function runCheckout() {
    const summary = checkout()
    closeDrawer()
    setTimeout(() => showReceipt(summary), 180)
  }

  function doCheckout() {
    if (cart.length === 0) return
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
            cart.map((i, idx) => (
              <div key={idx} className="flex gap-3 border-b border-line py-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-paper text-xl">
                  {i.emoji}
                </div>
                <div className="flex-1">
                  <b className="block text-[13px]">{i.name}</b>
                  <small className="font-mono text-[10.5px] text-ink-faint">
                    {i.price} EXPECTED · $0.00 CHARGED
                  </small>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-line px-5 py-4">
          <div className="mb-3 text-center font-mono text-[10.5px] text-ink-faint">
            Checking out records intent only — no card, no charge.
          </div>
          <button
            onClick={doCheckout}
            disabled={cart.length === 0}
            className="w-full rounded-xl bg-ink px-4 py-3 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
          >
            Checkout — $0.00 charged
          </button>
        </div>
      </aside>
    </>
  )
}
