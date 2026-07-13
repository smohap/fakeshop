import { priceToNumber } from './format'
import type { Product } from './types'

/**
 * Mocked shopping-assistant reply. No LLM — a small keyword heuristic over the
 * product catalogue so the panel feels responsive.
 */
export function assistantReply(message: string, products: Product[]): string {
  const m = message.toLowerCase().trim()
  if (!m) return 'Ask me to find something cheap, compare two ideas, or check if something will fit.'

  const byPrice = [...products].sort((a, b) => priceToNumber(a.price) - priceToNumber(b.price))
  const byIntent = [...products].sort((a, b) => b.intent - a.intent)

  if (/(cheap|budget|afford|inexpensive|lowest)/.test(m)) {
    const p = byPrice[0]
    return `The most budget-friendly concept right now is the ${p.name} at ${p.price} (by ${p.creator}). Want me to add it to your cart?`
  }
  if (/(compare|versus|vs\b|difference)/.test(m)) {
    const [a, b] = byIntent
    return `Comparing the two most-wanted: ${a.name} (${a.intent}% intent, ${a.price}) vs ${b.name} (${b.intent}% intent, ${b.price}). ${a.name} has the edge on demand.`
  }
  if (/(fit|size|measurements|will it fit|too small|too big)/.test(m)) {
    return 'Based on your saved measurements, most prototypes here fit true to size. Try the virtual Try-On on any prototype to preview the fit before you "buy".'
  }
  if (/(recommend|suggest|popular|trending|best)/.test(m)) {
    const p = byIntent[0]
    return `The crowd favorite is the ${p.name} — ${p.intent}% purchase intent. It's trending hard this week.`
  }
  if (/(hi|hello|hey|help)/.test(m)) {
    return 'Hey! I can find you something cheap, compare concepts, or tell you what’s trending. What are you after?'
  }
  return `I hear you. Everything on WishMart is a concept you can "buy" for free — try asking me for the cheapest item, what's trending, or to compare two products.`
}
