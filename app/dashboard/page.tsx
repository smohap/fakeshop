'use client'
import { HEATMAP, POLL, TOP_CITIES, WEEK } from '@/lib/data'
import { Glass } from '@/components/ui/Glass'

const STATS = [
  { label: 'Purchase intent', value: '82%', delta: '▲ 6% this week' },
  { label: 'Fake purchases', value: '1,204', delta: '▲ 312 this week' },
  { label: 'Wishlist adds', value: '3,890', delta: '▲ 18% this week' },
  { label: 'Price acceptance', value: '$128', delta: '71% said "fair"' },
]

function heatColor(v: number) {
  return v > 0.75 ? 'var(--color-intent)' : v > 0.5 ? '#8FCB9E' : v > 0.25 ? 'var(--color-intent-tint)' : 'rgba(46,158,78,.12)'
}

export default function DashboardPage() {
  return (
    <div className="animate-fadeup">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-extrabold">Solar-Weave Field Jacket — Creator Dashboard</h1>
          <p className="mt-1 text-[12.5px] text-ink-soft">🧪 Prototype · Testing stage · Live since 14 days</p>
        </div>
        <button className="glass rounded-xl px-4 py-2.5 text-sm font-bold">Export report</button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {STATS.map((s) => (
          <Glass key={s.label} padded>
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-ink-faint">{s.label}</div>
            <div className="font-display text-2xl font-extrabold">{s.value}</div>
            <div className="mt-1 font-mono text-[11px] text-intent-dark">{s.delta}</div>
          </Glass>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <Glass padded>
            <h3 className="mb-4 font-display text-sm font-bold">Weekly demand trend</h3>
            <div className="flex h-32 items-end gap-2">
              {WEEK.map((w) => (
                <div key={w.d} className="relative flex-1 rounded-t" style={{ height: `${w.v}%`, background: 'linear-gradient(180deg,var(--color-intent),var(--color-intent-dark))' }}>
                  <span className="absolute -bottom-5 left-0 right-0 text-center font-mono text-[9px] text-ink-faint">{w.d}</span>
                </div>
              ))}
            </div>
          </Glass>

          <Glass padded>
            <h3 className="mb-4 font-display text-sm font-bold">Demand heatmap — where intent is strongest</h3>
            <div className="grid grid-cols-10 gap-1">
              {HEATMAP.map((v, i) => (
                <div key={i} className="aspect-square rounded" style={{ background: heatColor(v) }} />
              ))}
            </div>
          </Glass>

          <Glass padded>
            <h3 className="mb-4 font-display text-sm font-bold">Prototype poll — &quot;Should we manufacture this?&quot;</h3>
            {POLL.map((p) => (
              <div key={p.q} className="mb-3">
                <div className="mb-1.5 text-[12.5px] font-semibold">{p.q}</div>
                <div className="flex h-5.5 items-center overflow-hidden rounded bg-paper" style={{ height: 22 }}>
                  <div className="flex h-full items-center px-2 font-mono text-[10px] text-white" style={{ width: `${p.pct}%`, background: p.color }}>
                    {p.pct}%
                  </div>
                </div>
              </div>
            ))}
          </Glass>
        </div>

        <div className="space-y-4">
          <Glass padded>
            <h3 className="mb-4 font-display text-sm font-bold">Launch Readiness Index</h3>
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0 rounded-full" style={{ background: 'conic-gradient(var(--color-intent) 0% 79%, var(--color-intent-tint) 79% 100%)' }}>
                <div className="absolute inset-2.5 flex flex-col items-center justify-center rounded-full" style={{ background: 'var(--glass-bg-strong)' }}>
                  <strong className="font-display text-xl">79</strong>
                  <span className="font-mono text-[8px] text-ink-faint">/ 100</span>
                </div>
              </div>
              <div className="text-[12.5px] text-ink-soft">
                Strong intent and sentiment. Pricing acceptance is the limiting factor — consider testing a $109 tier before
                manufacturing.
              </div>
            </div>
          </Glass>

          <Glass padded>
            <h3 className="mb-2 font-display text-sm font-bold">AI sentiment summary</h3>
            <p className="text-[12.5px] leading-relaxed text-ink-soft">
              Most testers love the fit and the water-resistant shell, but find the expected price a little high for a jacket
              without pockets. Adding two front pockets is the single most requested change.
            </p>
          </Glass>

          <Glass padded>
            <h3 className="mb-3 font-display text-sm font-bold">Top cities by intent</h3>
            <table className="w-full text-xs">
              <tbody>
                {TOP_CITIES.map((c) => (
                  <tr key={c.city}>
                    <td className="py-1.5 text-ink-soft">{c.city}</td>
                    <td className="py-1.5 text-right font-mono text-intent-dark">{c.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Glass>
        </div>
      </div>
    </div>
  )
}
