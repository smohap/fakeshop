'use client'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { Glass } from '@/components/ui/Glass'
import { ProductForm } from '@/components/sell/ProductForm'
import type { ProductRow } from '@/lib/supabase/types'

export default function SellPage() {
  const { user, authDisabled, openAuth } = useAuth()
  const [mine, setMine] = useState<ProductRow[]>([])

  const reload = useCallback(async () => {
    if (!user) return
    const { data } = await createClient()
      .from('products')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
    setMine((data as ProductRow[]) ?? [])
  }, [user])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async data load
    reload()
  }, [reload])

  async function remove(id: string) {
    await createClient().from('products').delete().eq('id', id)
    reload()
  }

  if (authDisabled) {
    return (
      <div className="animate-fadeup mx-auto max-w-md py-16 text-center">
        <div className="mb-3 text-4xl">🏷️</div>
        <h2 className="font-display text-xl font-extrabold">Selling needs an account backend</h2>
        <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-soft">
          Configure Supabase (see the README) to list your own concepts and products.
        </p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="animate-fadeup mx-auto max-w-md py-16 text-center">
        <div className="mb-3 text-4xl">🏷️</div>
        <h2 className="font-display text-xl font-extrabold">Sign in to sell</h2>
        <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-ink-soft">
          List fake concepts for free, or real products with Premium.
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
        <h2 className="font-display text-lg font-extrabold">🏷️ Sell on WishMart</h2>
        <span className="font-mono text-[11px] text-ink-faint">MARKETPLACE</span>
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
        <ProductForm onListed={reload} />

        <div>
          <h3 className="mb-3 font-display text-[15px] font-bold">Your listings</h3>
          {mine.length === 0 ? (
            <Glass padded className="text-center text-[13px] text-ink-faint">
              Nothing listed yet. Your products will appear here and in the Community rail.
            </Glass>
          ) : (
            <div className="space-y-2.5">
              {mine.map((p) => (
                <Glass key={p.id} padded className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"
                    style={{ background: p.bg ?? '#E9E2FB' }}
                  >
                    {p.emoji}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] font-bold">{p.name}</div>
                    <div className="font-mono text-[10px] text-ink-faint">
                      {p.kind === 'real' ? `REAL · $${p.price_usd}` : `FAKE · $${p.price_usd}`} · {p.category}
                    </div>
                  </div>
                  <button
                    onClick={() => remove(p.id)}
                    aria-label={`Delete ${p.name}`}
                    className="rounded-lg border border-line px-2.5 py-1.5 text-[11.5px] font-bold text-tag-crowd transition hover:bg-tag-crowd/10"
                  >
                    Delete
                  </button>
                </Glass>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
