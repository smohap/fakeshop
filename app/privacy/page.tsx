import { Glass } from '@/components/ui/Glass'

export const metadata = { title: 'Privacy Policy · WishMart' }

export default function PrivacyPage() {
  return (
    <div className="animate-fadeup mx-auto max-w-2xl">
      <h1 className="mb-1 font-display text-2xl font-extrabold">Privacy Policy</h1>
      <p className="mb-4 font-mono text-[11px] text-ink-faint">Last updated: 2026</p>
      <Glass padded className="space-y-4 text-[13.5px] leading-relaxed text-ink-soft">
        <p>
          WishMart is operated by AIDO Technologies Ltd. This placeholder policy explains, in
          plain terms, what we handle. Replace it with your reviewed legal copy before public launch.
        </p>
        <div>
          <h2 className="mb-1 font-display text-base font-bold text-ink">What we store</h2>
          <p>
            When you create an account we store your email, an optional display name, and any
            profile/shipping details you choose to add. We store your Wish-credit balance, premium
            status, product listings, and a ledger of credit activity.
          </p>
        </div>
        <div>
          <h2 className="mb-1 font-display text-base font-bold text-ink">Payments</h2>
          <p>
            Card payments are processed by Stripe; we never see or store your card details. We
            retain only a record that a purchase occurred and the credits/subscription it granted.
          </p>
        </div>
        <div>
          <h2 className="mb-1 font-display text-base font-bold text-ink">Contact</h2>
          <p>
            Questions about your data? Email{' '}
            <a className="text-intent-dark underline" href="mailto:hello@aidotech.example">
              hello@aidotech.example
            </a>
            .
          </p>
        </div>
      </Glass>
    </div>
  )
}
