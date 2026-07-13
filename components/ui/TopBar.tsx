'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAppStore } from '@/context/AppStore'
import { formatCoins } from '@/lib/format'
import { NAV_ITEMS, isActivePath } from './nav-items'
import { ThemeToggle } from './ThemeToggle'

export function TopBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { cart, wallet, openDrawer } = useAppStore()

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-6">
      <div className="glass-strong mx-auto flex max-w-6xl items-center gap-3 rounded-2xl px-4 py-2.5">
        <Link href="/" className="whitespace-nowrap font-display text-lg font-black tracking-tight">
          Wish<span className="text-intent">Mart</span>
        </Link>

        <button
          onClick={() => router.push('/search')}
          className="glass flex flex-1 items-center gap-2 rounded-full px-4 py-2 text-left text-[13px] text-ink-faint"
          aria-label="Search"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <span className="hidden truncate sm:inline">Search products, creators, or things that don&apos;t exist yet…</span>
          <span className="truncate sm:hidden">Search…</span>
        </button>

        {/* desktop primary nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-full px-3 py-2 text-[13px] font-semibold transition ${
                isActivePath(pathname, n.href) ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {n.label}
            </Link>
          ))}
          <Link
            href="/dashboard"
            className={`rounded-full px-3 py-2 text-[13px] font-semibold transition ${
              isActivePath(pathname, '/dashboard') ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
            }`}
          >
            Creator
          </Link>
        </nav>

        <Link
          href="/wallet"
          className="glass hidden items-center gap-1.5 rounded-full px-3 py-2 font-mono text-xs font-bold sm:flex"
          title="WishCard balance"
        >
          💳 {formatCoins(wallet.balance)} WC
        </Link>

        <button onClick={openDrawer} aria-label="Cart" className="glass relative flex h-9 w-9 items-center justify-center rounded-full">
          🛍
          {cart.length > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-intent px-1 font-mono text-[10px] font-bold text-white">
              {cart.length}
            </span>
          )}
        </button>

        <ThemeToggle />
      </div>
    </header>
  )
}
