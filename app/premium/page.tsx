'use client'
import { useState } from 'react'
import { useAppStore } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Glass } from '@/components/ui/Glass'

const PLANS = [
  { id: 'monthly' as const, name: 'Monthly', price: '$10', per: '/month', blurb: 'Billed monthly. Cancel anytime.' },
  { id: 'yearly' as const, name: 'Yearly', price: '$100', per: '/year', blurb: 'Two months free vs monthly.' },
]

const PERKS = [
  'List real products in the marketplace (not just fakes)',
  'Premium badge on your profile and listings',
  'Priority placement in the Community rail',
  'Everything on the free plan — credits, wishlists, drops',
]

export default function PremiumPage() {
  const { isPremium } = useAppStore()
  const { user, profile, authDisabled, openAuth, refreshProfile } = useAuth()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function subscribe(plan: 'monthly' | 'yearly') {
    if (!authDisabled && !user) {
      openAuth(() => subscribe(plan))
      return
    }
    setBusy(plan)
    setError(null)
    const { error } = await createClient().rpc('subscribe', { plan })
    setBusy(null)
    if (error) {
      setError(error.message)
      return
    }
    await refreshProfile()
  }

  return (
    <div className="animate-fadeup mx-auto max-w-3xl">
      <div className="mb-2 mt-1 text-center">
        <h2 className="font-display text-2xl font-extrabold">⭐ WishMart Premium</h2>
        <p className="mx-auto mt-2 max-w-lg text-[13.5px] text-ink-soft">
          Unlock real-product selling and stand out as a creator. Payments are{' '}
          <strong>simulated</strong> — no card is ever charged.
        </p>
      </div>

      {isPremium && (
        <Glass padded className="my-4 text-center">
          <div className="font-display text-lg font-extrabold text-intent-dark">
            You&apos;re Premium 🎉
          </div>
          <div className="mt-1 text-[13px] text-ink-soft">
            Plan: <strong>{profile?.premium_plan ?? '—'}</strong>
            {profile?.premium_until && (
              <> · renews {new Date(profile.premium_until).toLocaleDateString()}</>
            )}
          </div>
        </Glass>
      )}

      <div className="my-5 grid gap-4 sm:grid-cols-2">
        {PLANS.map((pl) => (
          <Glass key={pl.id} padded className="flex flex-col">
            <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">{pl.name}</div>
            <div className="mt-1 font-display text-3xl font-extrabold">
              {pl.price}
              <span className="text-sm font-bold text-ink-soft">{pl.per}</span>
            </div>
            <p className="mt-1 text-[12.5px] text-ink-soft">{pl.blurb}</p>
            <button
              onClick={() => subscribe(pl.id)}
              disabled={busy !== null}
              className="mt-4 w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
            >
              {busy === pl.id
                ? 'Processing…'
                : isPremium
                  ? `Switch to ${pl.name.toLowerCase()}`
                  : `Subscribe (simulated)`}
            </button>
          </Glass>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-4 text-center text-[12.5px] font-semibold text-tag-crowd">
          {error}
        </p>
      )}

      <Glass padded>
        <h3 className="mb-2 font-display text-[15px] font-bold">What&apos;s included</h3>
        <ul className="space-y-1.5">
          {PERKS.map((p) => (
            <li key={p} className="flex items-start gap-2 text-[13px] text-ink-soft">
              <span className="text-intent-dark">✓</span>
              {p}
            </li>
          ))}
        </ul>
      </Glass>
    </div>
  )
}
