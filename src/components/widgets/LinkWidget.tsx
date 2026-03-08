import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import type { LinkWidgetProps } from "@/types"

type Props = LinkWidgetProps & { className?: string; compact?: boolean }

function normalizeUrl(value: string): string {
  return value.startsWith("http") ? value : `https://${value}`
}

function getDisplayUrl(value: string): string {
  try {
    const url = new URL(normalizeUrl(value))
    return url.hostname.replace("www.", "") + (url.pathname !== "/" ? url.pathname : "")
  } catch {
    return value
  }
}

export function LinkWidget({ label, value, className, compact }: Props) {
  const href = normalizeUrl(value)
  const display = getDisplayUrl(value)

  if (compact) {
    return (
      <div className={cn("flex items-center gap-1.5 text-xs", className)}>
        <span className="shrink-0" style={{ color: '#7d6b56' }}>{label}:</span>
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
          className="truncate transition-colors inline-flex items-center gap-1" style={{ color: '#e8a440' }}>
          {display} <ExternalLink className="h-2.5 w-2.5 opacity-50 shrink-0" />
        </a>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium uppercase tracking-widest" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{label}</span>
      <a href={href} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm transition-colors group w-fit" style={{ color: '#e8a440' }}>
        {display}
        <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />
      </a>
    </div>
  )
}