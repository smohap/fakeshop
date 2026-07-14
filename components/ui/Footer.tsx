'use client'
import Link from 'next/link'

type FooterLink = { label: string; href: string; external?: boolean }

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Get to Know Us',
    links: [
      { label: 'About WishMart', href: '/' },
      { label: 'How it works', href: '/' },
      { label: 'Careers', href: '#' },
      { label: 'Press releases', href: '#' },
      { label: 'Sustainability', href: '#' },
    ],
  },
  {
    title: 'Make Money with Us',
    links: [
      { label: 'Sell on WishMart', href: '/sell' },
      { label: 'Become a Creator', href: '/dashboard' },
      { label: 'Go Premium', href: '/premium' },
      { label: 'Affiliate programme', href: '#' },
      { label: 'Advertise your products', href: '#' },
    ],
  },
  {
    title: 'Let Us Help You',
    links: [
      { label: 'Your account', href: '/me' },
      { label: 'Your wallet & credits', href: '/wallet' },
      { label: 'Your wishlist', href: '/wishlist' },
      { label: 'Help centre', href: '#' },
      { label: 'Contact us', href: 'mailto:hello@aidotech.example', external: true },
    ],
  },
  {
    title: 'Discover WishMart',
    links: [
      { label: 'Home', href: '/' },
      { label: 'Daily drops', href: '/drops' },
      { label: 'Search everything', href: '/search' },
      { label: 'Premium perks', href: '/premium' },
    ],
  },
]

const SOCIALS: { label: string; href: string; icon: string }[] = [
  { label: 'Instagram', href: '#', icon: '📷' },
  { label: 'Facebook', href: '#', icon: 'f' },
  { label: 'X', href: '#', icon: '𝕏' },
]

const LEGAL: FooterLink[] = [
  { label: 'Privacy Notice', href: '/privacy' },
  { label: 'Conditions of Use', href: '/terms' },
  { label: 'Cookie preferences', href: '#' },
  { label: 'Interest-based ads', href: '#' },
]

function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  if (link.external || link.href === '#') {
    return (
      <a href={link.href} className={className}>
        {link.label}
      </a>
    )
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  )
}

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="mx-auto mt-8 w-full max-w-6xl px-4 pb-28 md:px-6 md:pb-10">
      <div className="glass overflow-hidden rounded-2xl">
        {/* Back to top */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="block w-full border-b border-line py-3 text-center text-[12.5px] font-semibold text-ink-soft transition hover:text-ink"
        >
          ↑ Back to top
        </button>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 px-5 py-8 md:grid-cols-4 md:px-8">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="mb-3 font-display text-[13px] font-bold">{col.title}</h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <FooterAnchor
                      link={link}
                      className="text-[12.5px] text-ink-soft transition hover:text-ink hover:underline"
                    />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Brand + socials divider */}
        <div className="flex flex-col items-center gap-4 border-t border-line px-5 py-5 sm:flex-row sm:justify-between md:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-black tracking-tight">
              Wish<span className="text-intent">Mart</span>
            </span>
            <span className="hidden text-[12px] text-ink-faint sm:inline">🇦🇺 Australia</span>
          </div>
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

        {/* Legal + copyright bar */}
        <div className="border-t border-line px-5 py-5 md:px-8">
          <nav
            aria-label="Legal"
            className="mb-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[12px]"
          >
            {LEGAL.map((link) => (
              <FooterAnchor
                key={link.label}
                link={link}
                className="text-ink-soft transition hover:text-ink hover:underline"
              />
            ))}
          </nav>
          <p className="text-center font-mono text-[11px] text-ink-faint">
            <span className="align-middle text-[17px] leading-none">©</span> {year} AIDO
            Technologies Ltd. · All concepts are for demonstration. Nothing here is a real product.
          </p>
        </div>
      </div>
    </footer>
  )
}
