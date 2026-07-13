export interface Personality {
  title: string
  blurb: string
}

/** Derive a playful shopping personality from the user's activity. */
export function shoppingPersonality(
  votes: Record<number, string>,
  savedTotal: number,
  wishlistCount: number,
): Personality {
  const values = Object.values(votes)
  const count = (v: string) => values.filter((x) => x === v).length

  if (values.length === 0 && wishlistCount === 0 && savedTotal === 0) {
    return { title: 'New Explorer', blurb: 'Just getting started — browse around and start voting on concepts you love.' }
  }
  if (count('expensive') >= 2 && count('expensive') >= count('love')) {
    return { title: 'Bargain Scout', blurb: 'You know value when you see it and aren’t afraid to say when a price is too steep.' }
  }
  if (count('love') >= 2) {
    return { title: 'Enthusiast', blurb: 'You fall for great design fast — creators love shoppers with your energy.' }
  }
  if (wishlistCount >= 4) {
    return { title: 'Curator', blurb: 'You’re building a beautiful wishlist. Taste-maker behavior.' }
  }
  return { title: 'Trend Explorer', blurb: 'You sample widely and keep an open mind about what gets made next.' }
}

/** Bounded 0–100 intent engagement score. */
export function intentScore(
  votes: Record<number, string>,
  savedTotal: number,
  wishlistCount: number,
): number {
  const raw = savedTotal / 10 + wishlistCount * 3 + Object.keys(votes).length * 4
  return Math.min(100, Math.round(raw))
}
