import { cn } from "@/lib/utils"
import { formatDate, diffInDays, now, isFuture, isValidDate } from "@/lib/date"
import type { DateWidgetProps } from "@/types"

type Props = DateWidgetProps & { className?: string; compact?: boolean }

// Normalise common user input patterns to ISO YYYY-MM-DD
function normaliseDate(value: string): string {
  const trimmed = value.trim()
  // Already ISO: 2007-02-11
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed
  // DD/MM/YYYY or DD.MM.YYYY
  const dmy = trimmed.match(/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})$/)
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`
  // MM/DD/YYYY
  const mdy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (mdy) return `${mdy[3]}-${mdy[1].padStart(2, "0")}-${mdy[2].padStart(2, "0")}`
  // YYYY MM DD or YYYY.MM.DD (spaces / dots as separators)
  const ymd = trimmed.match(/^(\d{4})[\s.](\d{1,2})[\s.](\d{1,2})$/)
  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, "0")}-${ymd[3].padStart(2, "0")}`
  return trimmed
}

function getRelative(iso: string): string {
  const days = diffInDays(now(), iso)
  if (isFuture(iso)) {
    const abs = Math.abs(days)
    if (abs === 0) return "Today"
    if (abs === 1) return "Tomorrow"
    return `In ${abs} days`
  }
  const years = Math.floor(Math.abs(days) / 365)
  if (years > 0) return `${years}yr ago`
  if (Math.abs(days) === 0) return "Today"
  return `${Math.abs(days)}d ago`
}

export function DateWidget({ label, value, className, compact }: Props) {
  const iso = normaliseDate(value)
  const valid = isValidDate(iso)

  if (!valid) {
    if (compact) {
      return (
        <div className={cn("flex items-center gap-1.5 text-xs", className)}>
          <span className="shrink-0" style={{ color: '#7d6b56' }}>{label}:</span>
          <span className="italic" style={{ color: '#4f4035' }}>{value}</span>
        </div>
      )
    }
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <span className="text-xs font-medium uppercase tracking-widest" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{label}</span>
        <span className="text-sm italic" style={{ color: '#4f4035' }}>{value}</span>
      </div>
    )
  }

  const formatted = formatDate(iso, "dd/MM/yyyy")
  const relative  = getRelative(iso)

  if (compact) {
    return (
      <div className={cn("flex items-center gap-1.5 text-xs", className)}>
        <span className="shrink-0" style={{ color: '#7d6b56' }}>{label}:</span>
        <span className="" style={{ color: '#f5ede0' }}>{formatted}</span>
        <span className="" style={{ color: '#7d6b56' }}>{relative}</span>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="text-xs font-medium uppercase tracking-widest" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="text-sm" style={{ color: '#f5ede0' }}>{formatted}</span>
        <span className="text-xs" style={{ color: '#7d6b56' }}>{relative}</span>
      </div>
    </div>
  )
}