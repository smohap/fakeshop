export function IntentMeter({ value, label = 'PURCHASE INTENT' }: { value: number; label?: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between font-mono text-[9.5px] text-ink-faint">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-intent-tint">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: 'linear-gradient(90deg, var(--color-intent), var(--color-intent-dark))' }}
        />
      </div>
    </div>
  )
}
