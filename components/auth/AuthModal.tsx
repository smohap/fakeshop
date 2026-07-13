'use client'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthProvider'

export function AuthModal() {
  const { authOpen, closeAuth, signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)

  // Reset + focus when opened; close on Escape.
  useEffect(() => {
    if (!authOpen) return
    // Intentional: clear stale form status each time the modal is opened.
    /* eslint-disable react-hooks/set-state-in-effect */
    setError(null)
    setInfo(null)
    setBusy(false)
    /* eslint-enable react-hooks/set-state-in-effect */
    const t = setTimeout(() => emailRef.current?.focus(), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuth()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [authOpen, closeAuth])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setBusy(true)
    if (mode === 'signin') {
      const { error } = await signInWithEmail(email, password)
      if (error) setError(error)
      // On success the provider closes the modal and resumes any pending action.
    } else {
      const { error, needsConfirmation } = await signUpWithEmail(email, password)
      if (error) setError(error)
      else if (needsConfirmation) {
        setInfo('Check your email to confirm your account, then sign in.')
        setMode('signin')
      }
    }
    setBusy(false)
  }

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity ${
        authOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!authOpen}
    >
      <div className="absolute inset-0 bg-black/50" onClick={closeAuth} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="glass-strong relative z-10 w-full max-w-[380px] rounded-2xl p-6"
      >
        <div className="mb-1 flex items-center justify-between">
          <h2 id="auth-title" className="font-display text-xl font-extrabold">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <button
            onClick={closeAuth}
            aria-label="Close sign-in"
            className="text-xl text-ink-faint hover:text-ink"
          >
            ×
          </button>
        </div>
        <p className="mb-4 text-[12.5px] text-ink-soft">
          Sign in to check out, buy credits, go premium, and sell your own concepts.
        </p>

        <button
          onClick={signInWithGoogle}
          className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 text-sm font-bold transition hover:brightness-95"
        >
          <span aria-hidden className="font-display font-black text-[15px]">G</span>
          Continue with Google
        </button>

        <div className="my-3 flex items-center gap-3 text-[11px] text-ink-faint">
          <span className="h-px flex-1 bg-line" />
          OR
          <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={onSubmit} className="space-y-2.5">
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">
              Email
            </span>
            <input
              ref={emailRef}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wide text-ink-faint">
              Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-intent"
            />
          </label>

          {error && (
            <p role="alert" className="text-[12px] font-semibold text-tag-crowd">
              {error}
            </p>
          )}
          {info && (
            <p role="status" className="text-[12px] font-semibold text-intent-dark">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-intent-dark disabled:opacity-50"
          >
            {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <button
          onClick={() => {
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
            setError(null)
            setInfo(null)
          }}
          className="mt-3 w-full text-center text-[12.5px] text-ink-soft hover:text-ink"
        >
          {mode === 'signin'
            ? "New here? Create an account"
            : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  )
}
