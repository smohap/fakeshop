'use client'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { hasSupabaseEnv } from '@/lib/supabase/env'
import type { Profile, ProfileEditable } from '@/lib/supabase/types'

interface AuthValue {
  user: User | null
  profile: Profile | null
  loading: boolean
  /** True when Supabase env vars are missing — the app runs a local-only demo. */
  authDisabled: boolean
  signInWithGoogle: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<{ error?: string }>
  signUpWithEmail: (
    email: string,
    password: string,
  ) => Promise<{ error?: string; needsConfirmation?: boolean }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  updateProfile: (patch: Partial<ProfileEditable>) => Promise<{ error?: string }>
  /** Open the sign-in modal; optionally run `pending` once sign-in succeeds. */
  openAuth: (pending?: () => void) => void
  authOpen: boolean
  closeAuth: () => void
}

const Ctx = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => (hasSupabaseEnv ? createClient() : null), [])
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState<boolean>(hasSupabaseEnv)
  const [authOpen, setAuthOpen] = useState(false)
  const pendingRef = useRef<null | (() => void)>(null)

  const loadProfile = useCallback(
    async (uid: string) => {
      if (!supabase) return
      const { data } = await supabase.from('profiles').select('*').eq('id', uid).single()
      setProfile((data as Profile) ?? null)
    },
    [supabase],
  )

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id)
  }, [user, loadProfile])

  useEffect(() => {
    // No Supabase configured: `loading` already initialises to false (hasSupabaseEnv).
    if (!supabase) return
    let active = true
    supabase.auth.getSession().then((res) => {
      if (!active) return
      const u = res.data.session?.user ?? null
      setUser(u)
      if (u) loadProfile(u.id)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        // Defer the profile fetch out of the auth callback (Supabase guidance).
        setTimeout(() => loadProfile(u.id), 0)
      } else {
        setProfile(null)
      }
      if (event === 'SIGNED_IN') {
        setAuthOpen(false)
        const fn = pendingRef.current
        pendingRef.current = null
        if (fn) setTimeout(fn, 0)
      }
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [supabase, loadProfile])

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }, [supabase])

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) return { error: 'Auth is not configured.' }
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return { error: error?.message }
    },
    [supabase],
  )

  const signUpWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) return { error: 'Auth is not configured.' }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      if (error) return { error: error.message }
      // With email confirmation enabled, no session is returned until confirmed.
      return { needsConfirmation: !data.session }
    },
    [supabase],
  )

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
  }, [supabase])

  const updateProfile = useCallback(
    async (patch: Partial<ProfileEditable>) => {
      if (!supabase || !user) return { error: 'Not signed in.' }
      const { error } = await supabase.from('profiles').update(patch).eq('id', user.id)
      if (error) return { error: error.message }
      await loadProfile(user.id)
      return {}
    },
    [supabase, user, loadProfile],
  )

  const openAuth = useCallback((pending?: () => void) => {
    pendingRef.current = pending ?? null
    setAuthOpen(true)
  }, [])

  const closeAuth = useCallback(() => {
    pendingRef.current = null
    setAuthOpen(false)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      user,
      profile,
      loading,
      authDisabled: !hasSupabaseEnv,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      refreshProfile,
      updateProfile,
      openAuth,
      authOpen,
      closeAuth,
    }),
    [
      user,
      profile,
      loading,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      refreshProfile,
      updateProfile,
      openAuth,
      authOpen,
      closeAuth,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Safe default so consumers (and unit tests) work without a mounted provider. */
const DEFAULT_AUTH: AuthValue = {
  user: null,
  profile: null,
  loading: false,
  authDisabled: true,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => ({}),
  signUpWithEmail: async () => ({}),
  signOut: async () => {},
  refreshProfile: async () => {},
  updateProfile: async () => ({}),
  openAuth: () => {},
  authOpen: false,
  closeAuth: () => {},
}

export function useAuth(): AuthValue {
  return useContext(Ctx) ?? DEFAULT_AUTH
}
