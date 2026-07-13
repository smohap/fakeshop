export interface NavItem {
  href: string
  label: string
  icon: string
}

/** Primary tabs shown in the mobile bottom bar and desktop top nav. */
export const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/drops', label: 'Drops', icon: '🎁' },
  { href: '/wishlist', label: 'Wishlist', icon: '♡' },
  { href: '/wallet', label: 'Wallet', icon: '💳' },
  { href: '/me', label: 'Me', icon: '👤' },
]

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(href + '/')
}
