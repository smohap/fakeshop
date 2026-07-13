import { describe, expect, test } from 'vitest'
import { classifySeedKind, creditsForUsd, creditsToSpend } from './credits'

describe('credit math', () => {
  test('creditsForUsd converts at 2000/$1', () => {
    expect(creditsForUsd(5)).toBe(10000)
    expect(creditsForUsd(10)).toBe(20000)
  })

  test('creditsForUsd rejects below the $5 minimum', () => {
    expect(() => creditsForUsd(1)).toThrow()
    expect(() => creditsForUsd(4.99)).toThrow()
  })

  test('creditsToSpend rounds price to whole credits', () => {
    expect(creditsToSpend(128)).toBe(128)
    expect(creditsToSpend(59.4)).toBe(59)
    expect(creditsToSpend(59.6)).toBe(60)
  })
})

describe('seed classification', () => {
  test("tag 'real' maps to real", () => {
    expect(classifySeedKind('real')).toBe('real')
  })

  test('every other tag maps to fake', () => {
    expect(classifySeedKind('prototype')).toBe('fake')
    expect(classifySeedKind('ai')).toBe('fake')
    expect(classifySeedKind('community')).toBe('fake')
  })
})
