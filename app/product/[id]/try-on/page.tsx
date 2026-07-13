'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PRODUCTS } from '@/lib/data'
import { useAppStore } from '@/context/AppStore'
import { Glass } from '@/components/ui/Glass'

const COLORS = [
  { hex: '#E0942B', name: 'Rust' },
  { hex: '#2F7DE0', name: 'Ocean' },
  { hex: '#14181A', name: 'Ink' },
  { hex: '#7C5CE0', name: 'Violet' },
]
const SIZES = ['XS', 'S', 'M', 'L', 'XL']

export default function TryOnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const product = PRODUCTS.find((p) => p.id === Number(id))
  const { addToCart, openDrawer } = useAppStore()
  const [color, setColor] = useState(COLORS[0].hex)
  const [size, setSize] = useState('M')

  if (!product) notFound()
  const p = product

  return (
    <div className="animate-fadeup">
      <div className="mb-3 mt-1 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-extrabold">👗 Virtual Try-On</h2>
        <span className="font-mono text-[11px] text-ink-faint">NO MIRROR REQUIRED</span>
      </div>

      <div className="grid gap-8 md:grid-cols-[340px_1fr]">
        <Glass className="relative flex h-[420px] items-center justify-center overflow-hidden">
          <div className="relative" style={{ width: 150, height: 320 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#E6C9A8', position: 'absolute', top: 0, left: 53 }} />
            <div style={{ width: 110, height: 150, borderRadius: '26px 26px 18px 18px', position: 'absolute', top: 48, left: 20, background: color, transition: 'background .2s ease' }} />
            <div style={{ width: 100, height: 120, background: '#3A3F3C', borderRadius: '0 0 10px 10px', position: 'absolute', top: 196, left: 25 }} />
          </div>
          <div className="absolute bottom-3.5 font-mono text-[10.5px] text-ink-faint">LIVE PREVIEW · SELFIE MODE OFF</div>
        </Glass>

        <div>
          <h3 className="font-display text-base font-bold">{p.name}</h3>
          <p className="mb-5 mt-1 text-[12.5px] text-ink-soft">
            🧪 Try before it&apos;s ever made. Your fit feedback goes straight to the creator&apos;s testing dashboard.
          </p>

          <div className="mb-5">
            <div className="mb-2 font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Color</div>
            <div className="flex gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  aria-label={c.name}
                  onClick={() => setColor(c.hex)}
                  className={`h-9 w-9 rounded-full transition ${color === c.hex ? 'ring-2 ring-ink ring-offset-2 ring-offset-transparent' : ''}`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mb-5">
            <div className="mb-2 font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Size</div>
            <div className="flex gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`h-9 w-9 rounded-lg text-[11px] font-bold transition ${
                    size === s ? 'bg-ink text-paper' : 'glass text-ink'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-intent bg-intent-tint px-3.5 py-3 text-[12.5px] text-intent-dark">
            ✅ <span>Great fit — shoulder and sleeve length match your saved measurements (size {size}).</span>
          </div>

          <div className="mt-5 flex gap-2.5">
            <button
              onClick={() => {
                addToCart({ name: p.name, emoji: p.emoji, price: p.price, tag: p.tag })
                openDrawer()
              }}
              className="flex-1 rounded-xl bg-ink px-4 py-3 text-sm font-bold text-paper transition hover:bg-intent-dark"
            >
              Add fitted item to cart
            </button>
            <Link href={`/product/${p.id}`} className="glass rounded-xl px-4 py-3 text-sm font-bold">
              Back to product
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
