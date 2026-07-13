import { describe, expect, test } from 'vitest'
import { assistantReply } from './assistant'
import { PRODUCTS } from './data'

describe('assistantReply', () => {
  test('cheap query names the lowest-price product', () => {
    const reply = assistantReply('find me something cheap', PRODUCTS)
    expect(reply).toContain('Mochi Cloud Mug') // $18 is the lowest
  })
  test('compare query names two products', () => {
    const reply = assistantReply('compare the top two', PRODUCTS)
    expect(reply).toMatch(/vs/i)
    expect(reply).toContain('Featherlight Desk Lamp') // highest intent 96
  })
  test('fit query reassures about sizing', () => {
    expect(assistantReply('will it fit me?', PRODUCTS).toLowerCase()).toContain('fit')
  })
  test('empty message returns guidance', () => {
    expect(assistantReply('', PRODUCTS)).toMatch(/cheap|compare|fit/i)
  })
})
