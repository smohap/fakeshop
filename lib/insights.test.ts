import { describe, expect, test } from 'vitest'
import { shoppingPersonality, intentScore } from './insights'

describe('shoppingPersonality', () => {
  test('votes dominated by expensive => Bargain Scout', () => {
    const votes = { 1: 'expensive', 2: 'expensive', 3: 'maybe' }
    expect(shoppingPersonality(votes, 0, 0).title).toBe('Bargain Scout')
  })
  test('no activity => New Explorer', () => {
    expect(shoppingPersonality({}, 0, 0).title).toBe('New Explorer')
  })
  test('lots of love => Enthusiast', () => {
    expect(shoppingPersonality({ 1: 'love', 2: 'love' }, 0, 0).title).toBe('Enthusiast')
  })
})

describe('intentScore', () => {
  test('is bounded at 100', () => {
    expect(intentScore({ 1: 'love' }, 100000, 100)).toBe(100)
  })
  test('reflects activity', () => {
    expect(intentScore({ 1: 'love', 2: 'buy' }, 100, 2)).toBe(24) // 10 + 6 + 8
  })
})
