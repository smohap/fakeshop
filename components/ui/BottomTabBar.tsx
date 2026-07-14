'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthProvider'
import { visibleNavItems, isActivePath } from './nav-items'

export function BottomTabBar() {
  const pathname = usePathname()
  const { user, authDisabled } = useAuth()
  const items = visibleNavItems(!!user, authDisabled)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 md:hidden">
      <div className="glass-strong mx-auto flex max-w-md items-center justify-around rounded-2xl px-1 py-1.5">
        {items.map((n) => {
          const active = isActivePath(pathname, n.href)
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-semibold transition ${
                active ? 'text-intent' : 'text-ink-faint'
              }`}
            >
              <span className={`text-lg leading-none ${active ? 'scale-110' : ''} transition`}>{n.icon}</span>
              {n.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
