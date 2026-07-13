export const priceToNumber = (p: string): number =>
  parseInt(p.replace(/[^0-9]/g, ''), 10) || 0

export const formatCoins = (n: number): string => n.toLocaleString('en-US')

export const dropOdds = (winners: number, entries: number): string =>
  entries === 0 ? '0.0' : ((winners / entries) * 100).toFixed(1)
