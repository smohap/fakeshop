import { describe, expect, test } from 'vitest'
import { priceToNumber, formatCoins, dropOdds } from './format'

describe('format helpers', () => {
  test('priceToNumber strips currency', () => {
    expect(priceToNumber('$128')).toBe(128)
    expect(priceToNumber('$1,299')).toBe(1299)
    expect(priceToNumber('free')).toBe(0)
  })
  test('formatCoins groups thousands', () => {
    expect(formatCoins(2400)).toBe('2,400')
    expect(formatCoins(950)).toBe('950')
  })
  test('dropOdds computes percent to one decimal', () => {
    expect(dropOdds(5, 1000)).toBe('0.5')
    expect(dropOdds(10, 200)).toBe('5.0')
  })
  test('dropOdds guards zero entries', () => {
    expect(dropOdds(5, 0)).toBe('0.0')
  })
})
