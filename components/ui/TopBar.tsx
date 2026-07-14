'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAppStore } from '@/context/AppStore'
import { useAuth } from '@/context/AuthProvider'
import { formatCoins } from '@/lib/format'
import { visibleNavItems, isActivePath } from './nav-items'
import { ThemeToggle } from './ThemeToggle'

export function TopBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { cart, wishBalance, openDrawer } = useAppStore()
  const { user, authDisabled } = useAuth()
  const navItems = visibleNavItems(!!user, authDisabled)
  // User-specific surfaces (wallet balance, Creator dashboard) follow the same
  // gate as authOnly nav items: shown when signed in, or in demo mode.
  const showAuthedNav = authDisabled || !!user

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
          {navItems.map((n) => (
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
          {showAuthedNav && (
            <Link
              href="/dashboard"
              className={`rounded-full px-3 py-2 text-[13px] font-semibold transition ${
                isActivePath(pathname, '/dashboard') ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
              }`}
            >
              Creator
            </Link>
          )}
        </nav>

        {showAuthedNav && (
          <div className="group relative hidden sm:block">
            <Link
              href="/wallet"
              aria-label={`Wallet — ${formatCoins(wishBalance)} credits`}
              title="Wish credit balance"
              className="glass flex h-9 w-9 items-center justify-center rounded-full text-intent-dark"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <rect x="2" y="5" width="20" height="14" rx="2.5" />
                <path d="M2 10h20" />
              </svg>
            </Link>
            {/* Balance reveal — absolutely positioned so the button never resizes. */}
            <span
              className="glass-strong pointer-events-none absolute right-0 top-11 z-50 -translate-y-1 scale-95 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[11px] font-bold text-intent-dark opacity-0 shadow-sm transition duration-200 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100"
              role="status"
            >
              💳 {formatCoins(wishBalance)} cr
            </span>
          </div>
        )}

        <button
          onClick={openDrawer}
          aria-label="Open cart"
          className="cart-btn glass relative flex h-9 w-9 items-center justify-center rounded-full text-ink"
        >
          {/* motion trail lines that fade in as the cart "drives" */}
          <span className="cart-trail absolute left-1 top-1/2 flex -translate-y-1/2 flex-col gap-[3px]" aria-hidden>
            <span className="block h-[1.5px] w-1.5 rounded bg-ink-faint" />
            <span className="block h-[1.5px] w-2.5 rounded bg-ink-faint" />
            <span className="block h-[1.5px] w-1 rounded bg-ink-faint" />
          </span>
          <svg
            className="cart-icon"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2.5 3.5h2l2.1 11.4a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.6-1.2L21 7.5H6" />
          </svg>
          {cart.length > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-intent px-1 font-mono text-[10px] font-bold text-white">
              {cart.length}
            </span>
          )}
        </button>

        <AuthControl />

        <ThemeToggle />
      </div>
    </header>
  )
}

function AuthControl() {
  const { user, profile, loading, authDisabled, openAuth, signOut } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false)
    }
    window.addEventListener('mousedown', onClick)
    return () => window.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  // Auth-disabled fallback: render nothing (local demo mode).
  if (authDisabled) return null
  if (loading) return <div className="h-9 w-9" aria-hidden />

  if (!user) {
    return (
      <button
        onClick={() => openAuth()}
        className="rounded-full bg-ink px-3.5 py-2 text-[13px] font-bold text-paper transition hover:bg-intent-dark"
      >
        Sign in
      </button>
    )
  }

  const initial = (profile?.display_name || user.email || '?').charAt(0).toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setMenuOpen((o) => !o)}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-intent font-display text-sm font-black text-white"
      >
        {initial}
      </button>
      {menuOpen && (
        <div
          role="menu"
          className="glass-strong absolute right-0 top-11 z-50 w-48 overflow-hidden rounded-xl py-1 text-[13px]"
        >
          <div className="border-b border-line px-3 py-2">
            <div className="truncate font-bold">{profile?.display_name || 'Your account'}</div>
            <div className="truncate font-mono text-[10px] text-ink-faint">{user.email}</div>
          </div>
          {[
            { href: '/me', label: '👤 Profile' },
            { href: '/wallet', label: '💰 Wallet & credits' },
            { href: '/premium', label: '⭐ Premium' },
            { href: '/sell', label: '🏷️ Sell' },
            ...(profile?.is_admin ? [{ href: '/admin', label: '🛠️ Admin' }] : []),
          ].map((m) => (
            <Link
              key={m.href}
              href={m.href}
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 hover:bg-black/5"
            >
              {m.label}
            </Link>
          ))}
          <button
            role="menuitem"
            onClick={() => {
              setMenuOpen(false)
              signOut()
            }}
            className="block w-full px-3 py-2 text-left text-tag-crowd hover:bg-black/5"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
