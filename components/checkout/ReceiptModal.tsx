'use client'
import { useAppStore } from '@/context/AppStore'

const RECEIPT_CLIP =
  'polygon(0% 0%,100% 0%,100% 97%,96% 100%,92% 97%,88% 100%,84% 97%,80% 100%,76% 97%,72% 100%,68% 97%,64% 100%,60% 97%,56% 100%,52% 97%,48% 100%,44% 97%,40% 100%,36% 97%,32% 100%,28% 97%,24% 100%,20% 97%,16% 100%,12% 97%,8% 100%,4% 97%,0% 100%)'

export function ReceiptModal() {
  const { receipt, hideReceipt } = useAppStore()
  const open = receipt !== null

  return (
    <div
      className={`fixed inset-0 z-[99] flex items-center justify-center bg-black/55 p-4 transition-opacity ${
        open ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
    >
      <div
        className="w-[280px] overflow-hidden transition-[height] duration-500"
        style={{ height: open ? 460 : 0, transitionTimingFunction: 'cubic-bezier(.2,.8,.2,1)' }}
      >
        <div
          className="w-[280px] bg-white px-5 pb-7 pt-6 font-mono text-[11px] text-neutral-800"
          style={{ clipPath: RECEIPT_CLIP }}
        >
          <div className="text-center font-display text-base font-black tracking-wide">WISHMART</div>
          <div className="mb-3.5 text-center text-[9.5px] text-neutral-400">INTENT RECEIPT · NOT AN INVOICE</div>
          <hr className="my-2.5 border-dashed border-neutral-300" />
          {receipt?.lines.map((l, i) => (
            <div key={i} className="mb-1 flex justify-between">
              <span>
                {l.emoji} {l.name.slice(0, 20)}
              </span>
              <span>{l.price}</span>
            </div>
          ))}
          <hr className="my-2.5 border-dashed border-neutral-300" />
          <div className="mb-1 flex justify-between">
            <span>ITEMS</span>
            <span>{receipt?.items ?? 0}</span>
          </div>
          {receipt?.creditsSpent != null && receipt.creditsSpent > 0 && (
            <div className="mb-1 flex justify-between">
              <span>CREDITS SPENT</span>
              <span>{receipt.creditsSpent} cr</span>
            </div>
          )}
          {receipt?.fakeSpendAdded != null && receipt.fakeSpendAdded > 0 && (
            <div className="mb-1 flex justify-between">
              <span>FAKE SPEND ADDED</span>
              <span>${receipt.fakeSpendAdded.toFixed(2)}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between text-[13px] font-bold">
            <span>AMOUNT CHARGED</span>
            <span>$0.00</span>
          </div>
          <div className="my-3.5 text-center text-xl font-bold tracking-wide">$0.00 CHARGED</div>
          <div className="mb-2.5 text-center text-[10px] leading-relaxed text-neutral-600">
            Thanks! Your purchase intent has been recorded. Creators now know people want this. No money
            moved.
          </div>
          <div className="mt-2.5 rounded-sm bg-intent-tint py-2 text-center font-bold text-intent-dark">
            +{receipt?.intentPts ?? 0} INTENT PTS TO CREATORS
          </div>
          <div className="mt-4 text-center">
            <button
              onClick={hideReceipt}
              className="rounded-md bg-ink px-5 py-2.5 font-body text-[13px] font-bold text-paper"
            >
              Keep browsing
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
