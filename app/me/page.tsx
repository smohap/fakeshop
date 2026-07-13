'use client'
import { useEffect, useState } from 'react'
import { useAppStore } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'
import { shoppingPersonality, intentScore } from '@/lib/insights'
import { formatCoins } from '@/lib/format'
import { PRODUCTS } from '@/lib/data'
import { VOTES } from '@/components/product/VoteRow'
import { Glass } from '@/components/ui/Glass'
import type { ProfileEditable } from '@/lib/supabase/types'

const FIELDS: { key: keyof ProfileEditable; label: string; span?: boolean }[] = [
  { key: 'display_name', label: 'Display name' },
  { key: 'phone', label: 'Phone' },
  { key: 'address_line1', label: 'Address line 1', span: true },
  { key: 'address_line2', label: 'Address line 2', span: true },
  { key: 'city', label: 'City' },
  { key: 'region', label: 'State / Region' },
  { key: 'postal_code', label: 'Postal code' },
  { key: 'country', label: 'Country' },
]

export default function MePage() {
  const { savedTotal, wishlist, votes, enteredDrops, fakeSpendTotal, wishBalance, isPremium } =
    useAppStore()
  const { user, profile, authDisabled, openAuth, updateProfile } = useAuth()

  const persona = shoppingPersonality(votes, savedTotal, wishlist.length)
  const score = intentScore(votes, savedTotal, wishlist.length)
  const voteLabel = (k: string) => VOTES.find((v) => v.k === k)?.label ?? k
  const recentVotes = Object.entries(votes).slice(-5).reverse()

  const stats = [
    { label: 'Fake spend', value: `$${formatCoins(Math.round(fakeSpendTotal))}`, note: '100% guilt-free' },
    { label: 'Items wishlisted', value: String(wishlist.length), note: 'saved for later' },
    { label: 'Drops entered', value: String(enteredDrops.length), note: 'fingers crossed' },
    { label: 'Intent score', value: String(score), note: 'out of 100' },
  ]

  // Signed-out gate (only when auth is actually configured).
  if (!authDisabled && !user) {
    return (
      <div className="animate-fadeup mx-auto max-w-md py-16 text-center">
        <div className="mb-3 text-4xl">👤</div>
        <h2 className="font-display text-xl font-extrabold">Sign in to see your profile</h2>
        <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-soft">
          Your credits, premium status, fake orders, and shipping details live in your account.
        </p>
        <button
          onClick={() => openAuth()}
          className="mt-5 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark"
        >
          Sign in
        </button>
      </div>
    )
  }

  return (
    <div className="animate-fadeup">
      <div className="mb-4 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">👤 Your Fake Orders</h2>
        <span className="font-mono text-[11px] text-ink-faint">SHOPPER DASHBOARD</span>
      </div>

      {/* Account summary — only when signed in */}
      {user && (
        <Glass padded className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">
              Credit balance
            </div>
            <div className="font-display text-2xl font-extrabold text-intent-dark">
              {formatCoins(wishBalance)} <span className="text-sm">credits</span>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] uppercase tracking-wide text-ink-faint">Plan</div>
            <div className="font-display text-lg font-extrabold">
              {isPremium ? '⭐ Premium' : 'Free'}
            </div>
            {isPremium && profile?.premium_until && (
              <div className="font-mono text-[10px] text-ink-faint">
                renews {new Date(profile.premium_until).toLocaleDateString()}
              </div>
            )}
          </div>
        </Glass>
      )}

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Glass key={s.label} padded>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">{s.label}</div>
            <div className="font-display text-2xl font-extrabold">{s.value}</div>
            <div className="mt-1 font-mono text-[11px] text-intent-dark">{s.note}</div>
          </Glass>
        ))}
      </div>

      {/* Editable profile form — only when signed in */}
      {user && <ProfileForm onSave={updateProfile} initial={profile} />}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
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

function ProfileForm({
  onSave,
  initial,
}: {
  onSave: (patch: Partial<ProfileEditable>) => Promise<{ error?: string }>
  initial: import('@/lib/supabase/types').Profile | null
}) {
  const [form, setForm] = useState<Partial<ProfileEditable>>({})
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initial) {
      const next: Partial<ProfileEditable> = {}
      for (const { key } of FIELDS) next[key] = initial[key] ?? ''
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncs form to loaded profile
      setForm(next)
    }
  }, [initial])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setStatus('saving')
    setError(null)
    const { error } = await onSave(form)
    if (error) {
      setStatus('error')
      setError(error)
    } else {
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 2000)
    }
  }

  return (
    <Glass padded>
      <h3 className="mb-3 font-display text-[15px] font-bold">Profile & shipping</h3>
      <form onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.key} className={f.span ? 'sm:col-span-2' : ''}>
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">
              {f.label}
            </span>
            <input
              value={(form[f.key] as string) ?? ''}
              onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
            />
          </label>
        ))}
        <div className="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={status === 'saving'}
            className="rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
          >
            {status === 'saving' ? 'Saving…' : 'Save profile'}
          </button>
          {status === 'saved' && (
            <span role="status" className="text-[12px] font-semibold text-intent-dark">
              Saved ✓
            </span>
          )}
          {status === 'error' && (
            <span role="alert" className="text-[12px] font-semibold text-tag-crowd">
              {error}
            </span>
          )}
        </div>
      </form>
    </Glass>
  )
}
