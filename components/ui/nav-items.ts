export interface NavItem {
  href: string
  label: string
  icon: string
  /** Shown only to signed-in users (still shown when auth is disabled / demo mode). */
  authOnly?: boolean
}

/** Primary tabs shown in the mobile bottom bar and desktop top nav. */
export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/drops', label: 'Drops', icon: '🎁' },
  { href: '/wishlist', label: 'Wishlist', icon: '♡' },
  { href: '/wallet', label: 'Wallet', icon: '💳', authOnly: true },
  { href: '/me', label: 'Me', icon: '👤', authOnly: true },
]

/** Filter nav items by auth state. When auth is disabled (demo) everything shows. */
export function visibleNavItems(signedIn: boolean, authDisabled: boolean): NavItem[] {
  if (authDisabled || signedIn) return NAV_ITEMS
  return NAV_ITEMS.filter((n) => !n.authOnly)
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(href + '/')
}
