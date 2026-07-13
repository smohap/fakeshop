import { describe, expect, test } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import React from 'react'
import { AppStore, useAppStore } from './AppStore'
import type { Drop } from '@/lib/types'

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <AppStore>{children}</AppStore>
)

const drop = (over: Partial<Drop> = {}): Drop => ({
  id: 1,
  name: 'D',
  creator: 'C',
  emoji: '👟',
  bg: '#eee',
  price: 450,
  winners: 5,
  entries: 10,
  ...over,
})

beforeEach(() => localStorage.clear())

describe('AppStore', () => {
  test('checkout moves cart price to savedTotal and clears cart', () => {
    const { result } = renderHook(() => useAppStore(), { wrapper })
    act(() => result.current.addToCart({ name: 'X', emoji: '🧥', price: '$128', tag: 'prototype' }))
    expect(result.current.cart).toHaveLength(1)
    let summary
    act(() => {
      summary = result.current.checkout()
    })
    expect(result.current.cart).toHaveLength(0)
    expect(result.current.savedTotal).toBe(128)
    expect(summary).toMatchObject({ items: 1, intentPts: 60 })
  })

  test('enterDrop fails when price exceeds daily limit', () => {
    const { result } = renderHook(() => useAppStore(), { wrapper })
    act(() => result.current.setDailyLimit(100))
    let r
    act(() => {
      r = result.current.enterDrop(drop({ price: 450 }))
    })
    expect(r).toEqual({ ok: false, reason: 'limit' })
  })

  test('enterDrop fails when balance insufficient', () => {
    const { result } = renderHook(() => useAppStore(), { wrapper })
    act(() => result.current.setDailyLimit(5000))
    let r
    act(() => {
      r = result.current.enterDrop(drop({ price: 999999 }))
    })
    expect(r).toEqual({ ok: false, reason: 'balance' })
  })

  test('enterDrop succeeds, debits balance and records entry', () => {
    const { result } = renderHook(() => useAppStore(), { wrapper })
    act(() => result.current.setDailyLimit(5000))
    act(() => {
      result.current.enterDrop(drop({ id: 3, price: 300 }))
    })
    expect(result.current.wallet.balance).toBe(2100)
    expect(result.current.hasEntered(3)).toBe(true)
  })

  test('topUp increases balance and prepends a transaction', () => {
    const { result } = renderHook(() => useAppStore(), { wrapper })
    const before = result.current.transactions.length
    act(() => result.current.topUp(1000, '$0.99'))
    expect(result.current.wallet.balance).toBe(3400)
    expect(result.current.transactions.length).toBe(before + 1)
  })

  test('toggleWishlist adds then removes', () => {
    const { result } = renderHook(() => useAppStore(), { wrapper })
    act(() => result.current.toggleWishlist(3))
    expect(result.current.isWished(3)).toBe(true)
    act(() => result.current.toggleWishlist(3))
    expect(result.current.isWished(3)).toBe(false)
  })
})
