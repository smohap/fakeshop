import { Glass } from '@/components/ui/Glass'

export const metadata = { title: 'Terms of Service · WishMart' }

export default function TermsPage() {
  return (
    <div className="animate-fadeup mx-auto max-w-2xl">
      <h1 className="mb-1 font-display text-2xl font-extrabold">Terms of Service</h1>
      <p className="mb-4 font-mono text-[11px] text-ink-faint">Last updated: 2026</p>
      <Glass padded className="space-y-4 text-[13.5px] leading-relaxed text-ink-soft">
        <p>
          These placeholder terms govern your use of WishMart, operated by AIDO Technologies Ltd.
          Replace with your reviewed legal copy before public launch.
        </p>
        <div>
          <h2 className="mb-1 font-display text-base font-bold text-ink">Wish credits</h2>
          <p>
            Wish credits are a platform-only balance used to record purchase intent on real
            products. They are purchased with real money via Stripe, have no cash value, and{' '}
            <strong>cannot be converted back to cash or transferred</strong>.
          </p>
        </div>
        <div>
          <h2 className="mb-1 font-display text-base font-bold text-ink">Premium & selling</h2>
          <p>
            Premium is a paid plan that unlocks listing real products. You are responsible for the
            accuracy of any products you list. We may remove listings that violate these terms.
          </p>
        </div>
        <div>
          <h2 className="mb-1 font-display text-base font-bold text-ink">No warranty</h2>
          <p>
            WishMart is provided “as is” for demonstration. Concept products may never be produced.
          </p>
        </div>
      </Glass>
    </div>
  )
}
