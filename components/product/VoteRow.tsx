'use client'
import { useAppStore } from '@/context/AppStore'

export const VOTES = [
  { k: 'love', label: 'Love It ❤️' },
  { k: 'buy', label: 'Would Buy 💰' },
  { k: 'maybe', label: 'Maybe 🤔' },
  { k: 'expensive', label: 'Too Expensive 💸' },
  { k: 'improve', label: 'Needs Improvement 🔧' },
  { k: 'no', label: 'Not Interested 👎' },
]

export function VoteRow({ productId }: { productId: number }) {
  const { votes, castVote } = useAppStore()
  const selected = votes[productId]
  return (
    <div className="flex flex-wrap gap-2">
      {VOTES.map((v) => (
        <button
          key={v.k}
          onClick={() => castVote(productId, v.k)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            selected === v.k ? 'bg-ink text-paper' : 'glass text-ink-soft'
          }`}
        >
          {v.label}
        </button>
      ))}
    </div>
  )
}
