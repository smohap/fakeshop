import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="animate-fadeup flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-4 text-6xl">🫧</div>
      <h1 className="font-display text-2xl font-extrabold">This concept doesn&apos;t exist yet</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">
        The page you&apos;re after isn&apos;t here — but plenty of things that don&apos;t exist are. Head back to the
        marketplace.
      </p>
      <Link href="/" className="mt-5 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-paper transition hover:bg-intent-dark">
        Back to WishMart
      </Link>
    </div>
  )
}
