'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Hydration-safe persisted state. Initializes with `initial` (so server and
 * first client render match), then loads any stored value after mount and
 * writes back on change.
 */
export function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  const hydrated = useRef(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      // Intentional hydration from localStorage after mount; SSR/first render
      // used `initial` so this is the one-time sync from the external store.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw != null) setValue(JSON.parse(raw) as T)
    } catch {
      /* ignore */
    }
    hydrated.current = true
  }, [key])

  useEffect(() => {
    if (!hydrated.current) return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  }, [key, value])

  return [value, setValue] as const
}
