'use client'
import { useAppStore } from '@/context/AppStore'

export function ThemeToggle() {
  const { theme, toggleTheme } = useAppStore()
  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className="glass flex h-9 w-9 items-center justify-center rounded-full text-sm transition hover:brightness-105"
    >
      {theme === 'light' ? '☾' : '☀'}
    </button>
  )
}
