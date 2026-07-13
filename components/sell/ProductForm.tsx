'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/context/AppStore'
import { CATEGORIES } from '@/lib/data'
import { Glass } from '@/components/ui/Glass'
import type { ProductKind } from '@/lib/supabase/types'

const CATS = CATEGORIES.filter((c) => c !== 'All')

export function ProductForm({ onListed }: { onListed?: () => void }) {
  const { isPremium } = useAppStore()
  const [name, setName] = useState('')
  const [category, setCategory] = useState(CATS[0])
  const [emoji, setEmoji] = useState('📦')
  const [price, setPrice] = useState<number>(20)
  const [description, setDescription] = useState('')
  const [kind, setKind] = useState<ProductKind>('fake')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setOk(false)
    if (kind === 'real' && !isPremium) {
      setError('Listing real products requires Premium.')
      return
    }
    setBusy(true)
    const { error } = await createClient().rpc('list_product', {
      p_name: name,
      p_category: category,
      p_tag: kind === 'real' ? 'real' : 'community',
      p_emoji: emoji || '📦',
      p_bg: kind === 'real' ? '#DFF3E4' : '#E9E2FB',
      p_description: description,
      p_kind: kind,
      p_price_usd: price,
    })
    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    setName('')
    setDescription('')
    setPrice(20)
    setKind('fake')
    setOk(true)
    onListed?.()
  }

  return (
    <Glass padded>
      <h3 className="mb-3 font-display text-[15px] font-bold">List a product</h3>
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <label className="col-span-2">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">Name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
          />
        </label>

        <label>
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
          >
            {CATS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">Emoji</span>
            <input
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              maxLength={4}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-center text-lg outline-none focus-visible:ring-2 focus-visible:ring-intent"
            />
          </label>
          <label>
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">Price ($)</span>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
            />
          </label>
        </div>

        <label className="col-span-2">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
          />
        </label>

        {/* Kind toggle: 'real' gated behind premium */}
        <fieldset className="col-span-2">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">Type</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setKind('fake')}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-bold transition ${
                kind === 'fake' ? 'border-intent bg-intent text-white' : 'border-line bg-paper'
              }`}
            >
              Fake concept · free to list
            </button>
            <button
              type="button"
              onClick={() => isPremium && setKind('real')}
              disabled={!isPremium}
              aria-disabled={!isPremium}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-bold transition ${
                kind === 'real' ? 'border-intent bg-intent text-white' : 'border-line bg-paper'
              } ${!isPremium ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              Real product {isPremium ? '' : '· Premium'}
            </button>
          </div>
          {!isPremium && (
            <p className="mt-1.5 text-[11.5px] text-ink-soft">
              Only Premium sellers can list real products.{' '}
              <Link href="/premium" className="font-semibold text-intent-dark underline">
                Upgrade to Premium
              </Link>
            </p>
          )}
        </fieldset>

        {error && (
          <p role="alert" className="col-span-2 text-[12px] font-semibold text-tag-crowd">
            {error}
          </p>
        )}
        {ok && (
          <p role="status" className="col-span-2 text-[12px] font-semibold text-intent-dark">
            Listed! It now appears in the Community rail.
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="col-span-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
        >
          {busy ? 'Listing…' : 'List product'}
        </button>
      </form>
    </Glass>
  )
}
