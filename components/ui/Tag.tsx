import { TAG_META } from '@/lib/data'
import type { Tag as TagKey } from '@/lib/types'

export function Tag({ tag, className = '' }: { tag: TagKey; className?: string }) {
  const meta = TAG_META[tag]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold text-white ${className}`}
      style={{ background: meta.color }}
    >
      {meta.label}
    </span>
  )
}
