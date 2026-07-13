'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usePersistedState } from './usePersistedState'
import { useAuth } from './AuthProvider'
import { SEED_TRANSACTIONS } from '@/lib/data'
import { priceToNumber } from '@/lib/format'
import type { CartItem, Drop, Transaction } from '@/lib/types'

interface Wallet {
  balance: number
  dailyLimit: number
  spentToday: number
}

export interface ReceiptSummary {
  lines: { emoji: string; name: string; price: string }[]
  items: number
  intentPts: number
  /** Credits debited for real products (signed-in checkout). */
  creditsSpent?: number
  /** Dollars added to fake-spend for fake products (signed-in checkout). */
  fakeSpendAdded?: number
}

export type EnterResult = { ok: true } | { ok: false; reason: 'balance' | 'limit' }

interface Store {
  // cart + checkout
  cart: CartItem[]
  addToCart: (item: CartItem) => void
  clearCart: () => void
  savedTotal: number
  checkout: () => ReceiptSummary
  // wishlist
  wishlist: number[]
  toggleWishlist: (id: number) => void
  isWished: (id: number) => boolean
  // wallet
  wallet: Wallet
  transactions: Transaction[]
  topUp: (coins: number, real: string) => void
  setDailyLimit: (n: number) => void
  enterDrop: (d: Drop) => EnterResult
  enteredDrops: number[]
  hasEntered: (id: number) => boolean
  // votes
  votes: Record<number, string>
  castVote: (productId: number, vote: string) => void
  // account-backed money (from profile when signed in; local demo otherwise)
  wishBalance: number
  fakeSpendTotal: number
  isPremium: boolean
  // theme
  theme: 'light' | 'dark'
  toggleTheme: () => void
  // ui: cart drawer
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  // ui: receipt
  receipt: ReceiptSummary | null
  showReceipt: (r: ReceiptSummary) => void
  hideReceipt: () => void
  // ui: assistant
  assistantOpen: boolean
  toggleAssistant: () => void
  closeAssistant: () => void
}

const Ctx = createContext<Store | null>(null)

export function AppStore({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth()
  const [cart, setCart] = usePersistedState<CartItem[]>('wm.cart', [])
  const [savedTotal, setSavedTotal] = usePersistedState<number>('wm.saved', 0)
  const [wishlist, setWishlist] = usePersistedState<number[]>('wm.wishlist', [])
  const [wallet, setWallet] = usePersistedState<Wallet>('wm.wallet', {
    balance: 2400,
    dailyLimit: 1000,
    spentToday: 0,
  })
  const [transactions, setTransactions] = usePersistedState<Transaction[]>(
    'wm.txns',
    SEED_TRANSACTIONS,
  )
  const [enteredDrops, setEnteredDrops] = usePersistedState<number[]>('wm.entered', [])
  const [votes, setVotes] = usePersistedState<Record<number, string>>('wm.votes', {})
  const [theme, setTheme] = usePersistedState<'light' | 'dark'>('wm.theme', 'light')

  // transient UI state (not persisted)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [receipt, setReceipt] = useState<ReceiptSummary | null>(null)
  const [assistantOpen, setAssistantOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Prefer the server-backed profile when signed in; otherwise the local demo.
  const wishBalance = profile ? profile.wish_balance : wallet.balance
  const fakeSpendTotal = profile ? Number(profile.fake_spend_total) : savedTotal
  const isPremium = profile?.is_premium ?? false

  const addToCart = useCallback((item: CartItem) => setCart((c) => [...c, item]), [setCart])
  const clearCart = useCallback(() => setCart([]), [setCart])

  const checkout = useCallback((): ReceiptSummary => {
    const lines = cart.map((i) => ({ emoji: i.emoji, name: i.name, price: i.price }))
    const items = cart.length
    const total = cart.reduce((sum, i) => sum + priceToNumber(i.price), 0)
    setSavedTotal((s) => s + total)
    setCart([])
    return { lines, items, intentPts: items * 60 }
  }, [cart, setCart, setSavedTotal])

  const toggleWishlist = useCallback(
    (id: number) =>
      setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id])),
    [setWishlist],
  )
  const isWished = useCallback((id: number) => wishlist.includes(id), [wishlist])

  const topUp = useCallback(
    (coins: number, real: string) => {
      setWallet((w) => ({ ...w, balance: w.balance + coins }))
      if (coins > 0) {
        setTransactions((t) => [
          {
            desc: 'WishCoins purchased',
            meta: `${real} charged to card on file`,
            amt: `+${coins.toLocaleString('en-US')} WC`,
            cls: 'real',
          },
          ...t,
        ])
      }
    },
    [setWallet, setTransactions],
  )

  const setDailyLimit = useCallback(
    (n: number) => setWallet((w) => ({ ...w, dailyLimit: n })),
    [setWallet],
  )

  const enterDrop = useCallback(
    (d: Drop): EnterResult => {
      if (d.price > wallet.balance) return { ok: false, reason: 'balance' }
      if (wallet.spentToday + d.price > wallet.dailyLimit) return { ok: false, reason: 'limit' }
      setWallet((w) => ({
        ...w,
        balance: w.balance - d.price,
        spentToday: w.spentToday + d.price,
      }))
      setEnteredDrops((e) => (e.includes(d.id) ? e : [...e, d.id]))
      setTransactions((t) => [
        {
          desc: `Entered "${d.name}" Drop`,
          meta: 'Demand Drop entry',
          amt: `-${d.price} WC`,
          cls: 'neg',
        },
        ...t,
      ])
      return { ok: true }
    },
    [wallet, setWallet, setEnteredDrops, setTransactions],
  )

  const hasEntered = useCallback((id: number) => enteredDrops.includes(id), [enteredDrops])

  const castVote = useCallback(
    (productId: number, vote: string) => setVotes((v) => ({ ...v, [productId]: vote })),
    [setVotes],
  )

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    [setTheme],
  )

  const value = useMemo<Store>(
    () => ({
      cart,
      addToCart,
      clearCart,
      savedTotal,
      checkout,
      wishlist,
      toggleWishlist,
      isWished,
      wallet,
      transactions,
      topUp,
      setDailyLimit,
      enterDrop,
      enteredDrops,
      hasEntered,
      votes,
      castVote,
      wishBalance,
      fakeSpendTotal,
      isPremium,
      theme,
      toggleTheme,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      receipt,
      showReceipt: (r) => setReceipt(r),
      hideReceipt: () => setReceipt(null),
      assistantOpen,
      toggleAssistant: () => setAssistantOpen((a) => !a),
      closeAssistant: () => setAssistantOpen(false),
    }),
    [
      cart, addToCart, clearCart, savedTotal, checkout, wishlist, toggleWishlist, isWished,
      wallet, transactions, topUp, setDailyLimit, enterDrop, enteredDrops, hasEntered,
      votes, castVote, wishBalance, fakeSpendTotal, isPremium,
      theme, toggleTheme, drawerOpen, receipt, assistantOpen,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppStore(): Store {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAppStore must be used within <AppStore>')
  return ctx
}
