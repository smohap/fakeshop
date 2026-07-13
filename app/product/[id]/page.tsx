'use client'
import { use, useEffect, useState } from 'react'
import Link from 'next/link'
import { PRODUCTS, TAG_META } from '@/lib/data'
import { useAppStore } from '@/context/AppStore'
import { classifySeedKind, creditsToSpend } from '@/lib/credits'
import { priceToNumber } from '@/lib/format'
import { fetchCommunityProduct, type CatalogProduct } from '@/lib/products'
import { Glass } from '@/components/ui/Glass'
import { Tag as TagPill } from '@/components/ui/Tag'
import { VoteRow } from '@/components/product/VoteRow'

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const product = PRODUCTS.find((p) => p.id === Number(id))
  const { addToCart, openDrawer, toggleWishlist, isWished } = useAppStore()

  // Non-seed ids resolve to a community (DB) product.
  if (!product) return <CommunityDetail id={id} />
  const p = product
  const meta = TAG_META[p.tag]
  const wished = isWished(p.id)
  const kind = classifySeedKind(p.tag)
  const priceUsd = priceToNumber(p.price)
  const ctaLabel = kind === 'real' ? `Fake-buy · ${creditsToSpend(priceUsd)} credits` : 'Fake-buy · free'

  return (
    <div className="animate-fadeup">
      <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink">
        ← Back to marketplace
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <Glass className="mb-2.5 flex h-72 items-center justify-center text-8xl" style={{ background: p.bg }}>
            {p.emoji}
          </Glass>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-13 w-13 rounded-lg" style={{ background: p.bg, width: 52, height: 52 }} />
            ))}
            <div className="flex items-center justify-center rounded-lg text-[11px] text-ink-faint" style={{ width: 52, height: 52, border: '1px solid var(--line)' }}>
              AR
            </div>
          </div>
        </div>

        <div>
          <span className="mb-3 inline-flex rounded-full px-3 py-1.5 font-mono text-[11px] font-bold text-white" style={{ background: meta.color }}>
            {meta.label}
          </span>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{p.name}</h1>
          <div className="mb-4 mt-1 text-[13px] text-ink-soft">
            By <strong className="text-ink">{p.creator}</strong> · Verified Designer
          </div>

          <div className="mb-4 flex items-baseline gap-2.5">
            <div className="font-mono text-2xl font-bold">{p.price}</div>
            <div className="font-mono text-[11px] text-ink-faint">EXPECTED PRICE · NOT CHARGED</div>
          </div>

          <Glass padded className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[13px] font-bold">Purchase Intent Meter</span>
              <span className="font-mono text-[15px] font-bold text-intent-dark">{p.intent}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-intent-tint">
              <div className="h-full rounded-full" style={{ width: `${p.intent}%`, background: 'linear-gradient(90deg,var(--color-intent),var(--color-intent-dark))' }} />
            </div>
            <div className="mt-2 font-mono text-[10.5px] text-ink-faint">4,102 SHOPPERS HAVE WEIGHED IN THIS MONTH</div>
          </Glass>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {[`STAGE: ${p.stage.toUpperCase()}`, 'MFG COUNTRY: TBD', 'EST. RELEASE: Q3', 'PATENT: PENDING'].map((s) => (
              <span key={s} className="glass rounded px-2.5 py-1.5 font-mono text-[10px] text-ink-soft">
                {s}
              </span>
            ))}
          </div>

          <div className="mb-5 flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                addToCart({ name: p.name, emoji: p.emoji, price: p.price, tag: p.tag, kind, priceUsd, seedRef: p.id })
                openDrawer()
              }}
              className="flex-1 rounded-xl bg-ink px-4 py-3 text-sm font-bold text-paper transition hover:bg-intent-dark"
            >
              {ctaLabel}
            </button>
            <button onClick={() => toggleWishlist(p.id)} className="glass rounded-xl px-4 py-3 text-sm font-bold">
              {wished ? '❤ Wishlisted' : '♡ Wishlist'}
            </button>
            <Link href={`/product/${p.id}/try-on`} className="glass rounded-xl px-4 py-3 text-sm font-bold">
              Try it on
            </Link>
          </div>

          <div className="mb-5">
            <VoteRow productId={p.id} />
          </div>

          <p className="mb-5 text-[13.5px] leading-relaxed text-ink-soft">
            This {p.cat.toLowerCase()} concept from {p.creator} is currently in the {p.stage.toLowerCase()} stage. Add it to
            your cart to record your purchase intent — creators use signals like yours to decide what actually gets made,
            without spending a cent of your money.
          </p>

          <table className="w-full border-collapse text-[12.5px]">
            <tbody>
              {[
                ['Materials', 'Recycled ripstop shell, YKK hardware'],
                ['Manufacturing status', p.stage],
                ['Environmental impact', 'Low — 62% recycled input'],
                ['Would recommend', '89% of testers'],
              ].map(([k, v]) => (
                <tr key={k}>
                  <td className="w-2/5 border-b border-line py-2 font-mono text-ink-faint">{k}</td>
                  <td className="border-b border-line py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function CommunityDetail({ id }: { id: string }) {
  const { addToCart, openDrawer } = useAppStore()
  const [product, setProduct] = useState<CatalogProduct | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetchCommunityProduct(id).then((p) => {
      if (!active) return
      setProduct(p)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return <div className="animate-fadeup py-20 text-center text-sm text-ink-faint">Loading…</div>
  }
  if (!product) {
    return (
      <div className="animate-fadeup mx-auto max-w-md py-20 text-center">
        <div className="mb-2 text-4xl">🕳️</div>
        <h2 className="font-display text-xl font-extrabold">Product not found</h2>
        <p className="mt-2 text-[13.5px] text-ink-soft">This listing may have been removed.</p>
        <Link href="/" className="mt-4 inline-block text-[13px] font-semibold text-intent-dark underline">
          Back to marketplace
        </Link>
      </div>
    )
  }

  const cta =
    product.kind === 'real' ? `Fake-buy · ${creditsToSpend(product.priceUsd)} credits` : 'Fake-buy · free'

  return (
    <div className="animate-fadeup">
      <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft hover:text-ink">
        ← Back to marketplace
      </Link>
      <div className="grid gap-8 md:grid-cols-2">
        <Glass className="flex h-72 items-center justify-center text-8xl" style={{ background: product.bg }}>
          {product.emoji}
        </Glass>
        <div>
          <TagPill tag={product.tag} className="mb-3" />
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{product.name}</h1>
          <div className="mb-4 mt-1 text-[13px] text-ink-soft">
            By <strong className="text-ink">{product.creator}</strong> · Community listing
          </div>
          <div className="mb-4 flex items-baseline gap-2.5">
            <div className="font-mono text-2xl font-bold">{product.price}</div>
            <div className="font-mono text-[11px] text-ink-faint">
              {product.kind === 'real' ? 'SPENDS CREDITS · NOT CHARGED' : 'EXPECTED PRICE · NOT CHARGED'}
            </div>
          </div>
          <button
            onClick={() => {
              addToCart({
                name: product.name,
                emoji: product.emoji,
                price: product.price,
                tag: product.tag,
                kind: product.kind,
                priceUsd: product.priceUsd,
                productId: product.productId,
              })
              openDrawer()
            }}
            className="w-full rounded-xl bg-ink px-4 py-3 text-sm font-bold text-paper transition hover:bg-intent-dark"
          >
            {cta}
          </button>
        </div>
      </div>
    </div>
  )
}
