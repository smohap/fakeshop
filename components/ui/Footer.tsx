import Link from 'next/link'

const SOCIALS: { label: string; href: string; icon: string }[] = [
  { label: 'Instagram', href: '#', icon: '📷' },
  { label: 'Facebook', href: '#', icon: 'f' },
  { label: 'X', href: '#', icon: '𝕏' },
]

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="mx-auto mt-8 w-full max-w-6xl px-4 pb-28 md:px-6 md:pb-10">
      <div className="glass rounded-2xl px-5 py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-display text-sm font-extrabold">WishMart</div>
            <p className="mt-1 max-w-xs text-[12px] text-ink-soft">
              Shop anything. Buy (almost) nothing. Record intent, not regret.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
            <Link href="/privacy" className="text-ink-soft hover:text-ink">Privacy</Link>
            <Link href="/terms" className="text-ink-soft hover:text-ink">Terms</Link>
            <a href="mailto:hello@aidotech.example" className="text-ink-soft hover:text-ink">Contact</a>
          </nav>

          <div className="flex items-center gap-2">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-sm transition hover:brightness-95"
              >
                <span aria-hidden>{s.icon}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-line pt-4 text-center font-mono text-[11px] text-ink-faint">
          © {year} AIDO Technologies Ltd. · All concepts are for demonstration.
        </div>
      </div>
    </footer>
  )
}
