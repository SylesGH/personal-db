import { useState } from "react"
import { cn } from "@/lib/utils"
import type { LongTextWidgetProps } from "@/types"

type Props = LongTextWidgetProps & { className?: string; compact?: boolean }

const COLLAPSE_THRESHOLD = 180
const COMPACT_THRESHOLD = 40

export function LongTextWidget({ label, value, className, compact }: Props) {
  const [expanded, setExpanded] = useState(false)

  if (compact) {
    const truncated = value.length > COMPACT_THRESHOLD ? value.slice(0, COMPACT_THRESHOLD) + "…" : value
    return (
      <div className={cn("flex items-center gap-1.5 text-xs", className)}>
        <span className="shrink-0" style={{ color: '#7d6b56' }}>{label}:</span>
        <span className="truncate" style={{ color: '#b09a82' }}>{truncated}</span>
      </div>
    )
  }

  const isLong = value.length > COLLAPSE_THRESHOLD
  const displayed = isLong && !expanded ? value.slice(0, COLLAPSE_THRESHOLD) + "…" : value

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium uppercase tracking-widest" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{label}</span>
      <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#f5ede0' }}>{displayed}</p>
      {isLong && (
        <button onClick={() => setExpanded((p) => !p)}
          className="text-xs self-start mt-0.5 transition-colors" style={{ color: '#e8a440' }}>
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  )
}