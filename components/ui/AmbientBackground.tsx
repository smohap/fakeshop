export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -left-32 -top-40 h-[46rem] w-[46rem] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle at center, var(--mesh-1), transparent 62%)' }}
      />
      <div
        className="absolute -right-40 top-24 h-[42rem] w-[42rem] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle at center, var(--mesh-2), transparent 62%)' }}
      />
      <div
        className="absolute bottom-[-14rem] left-1/3 h-[40rem] w-[40rem] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle at center, var(--mesh-3), transparent 62%)' }}
      />
    </div>
  )
}
