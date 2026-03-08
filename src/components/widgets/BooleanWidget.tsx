import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { BooleanWidgetProps } from "@/types"

type Props = BooleanWidgetProps & { className?: string; compact?: boolean }

export function BooleanWidget({ label, value, className, compact }: Props) {
  const isTrue = value.toLowerCase() === "true"

  if (compact) {
    return (
      <div className={cn("flex items-center gap-1.5 text-xs", className)}>
        <span className="shrink-0" style={{ color: '#7d6b56' }}>{label}:</span>
        <span className={cn("font-medium", isTrue ? '' : '')}>
          {isTrue ? "Yes" : "No"}
        </span>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium uppercase tracking-widest" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{label}</span>
      <div className="flex items-center gap-2">
        <span className={cn("inline-flex items-center justify-center h-5 w-5 rounded-full",
          isTrue ? 'bg-[rgba(74,222,128,0.1)] text-[#4ade80]' : 'bg-[#1d1a16] text-[#7d6b56]')}>
          {isTrue ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
        </span>
        <span className={cn("text-sm", isTrue ? 'text-[#f5ede0]' : 'text-[#7d6b56]')}>
          {isTrue ? "Yes" : "No"}
        </span>
      </div>
    </div>
  )
}