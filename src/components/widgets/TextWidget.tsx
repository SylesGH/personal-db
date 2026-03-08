import { cn } from "@/lib/utils"
import type { TextWidgetProps } from "@/types"

type Props = TextWidgetProps & { className?: string; compact?: boolean }

export function TextWidget({ label, value, className, compact }: Props) {
  if (compact) {
    return (
      <div className={cn("flex items-center gap-1.5 text-xs", className)}>
        <span className="shrink-0" style={{ color: '#7d6b56' }}>{label}:</span>
        <span className="truncate" style={{ color: '#f5ede0' }}>{value}</span>
      </div>
    )
  }
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium uppercase tracking-widest" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{label}</span>
      <span className="text-sm" style={{ color: '#f5ede0' }}>{value}</span>
    </div>
  )
}