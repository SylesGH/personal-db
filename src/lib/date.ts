import {
  formatDistanceToNow,
  format,
  isToday,
  isYesterday,
  isTomorrow,
  isThisWeek,
  isThisMonth,
  isThisYear,
  isPast,
  isFuture,
  isValid,
  parseISO,
  differenceInSeconds,
  differenceInDays,
  addSeconds,
  addMinutes,
  addHours,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  subSeconds,
  subMinutes,
  subHours,
  subDays,
  subWeeks,
  subMonths,
  subYears,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isBefore,
  isAfter,
  isEqual,
} from "date-fns"

type DateInput = Date | string | number

export type TimeUnit = "seconds" | "minutes" | "hours" | "days" | "weeks" | "months" | "years"
export type BoundaryUnit = "day" | "week" | "month" | "year"

function toDate(date: DateInput): Date {
  if (date instanceof Date) return date
  if (typeof date === "string") return parseISO(date)
  return new Date(date)
}

// ─── Relative ────────────────────────────────────────────────────────────────

export function timeAgo(date: DateInput): string {
  return formatDistanceToNow(toDate(date), { addSuffix: true })
}

export function smartTimeAgo(date: DateInput): string {
  const d = toDate(date)
  const seconds = Math.abs(differenceInSeconds(new Date(), d))
  if (seconds < 60) return "just now"
  if (seconds < 3600) return timeAgo(d)
  if (isToday(d)) return `Today at ${formatTime(d)}`
  if (isYesterday(d)) return `Yesterday at ${formatTime(d)}`
  if (isThisWeek(d)) return format(d, "EEEE 'at' h:mm a")
  if (isThisYear(d)) return format(d, "MMM d")
  return formatDate(d)
}

export function smartDate(date: DateInput): string {
  const d = toDate(date)
  if (isToday(d)) return `Today at ${formatTime(d)}`
  if (isYesterday(d)) return `Yesterday at ${formatTime(d)}`
  if (isTomorrow(d)) return `Tomorrow at ${formatTime(d)}`
  if (isThisWeek(d)) return format(d, "EEEE 'at' h:mm a")
  if (isThisYear(d)) return format(d, "MMM d 'at' h:mm a")
  return formatDateTime(d)
}

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatDate(date: DateInput, pattern = "MMM d, yyyy"): string {
  return format(toDate(date), pattern)
}

export function formatDateTime(date: DateInput, pattern = "MMM d, yyyy · h:mm a"): string {
  return format(toDate(date), pattern)
}

export function formatTime(date: DateInput, pattern = "h:mm a"): string {
  return format(toDate(date), pattern)
}

export function formatLong(date: DateInput): string {
  return format(toDate(date), "EEEE, MMMM do, yyyy")
}

// ─── Checks ───────────────────────────────────────────────────────────────────

export function isValidDate(date: unknown): boolean {
  if (!date) return false
  return isValid(toDate(date as DateInput))
}

export function isBetween(date: DateInput, start: DateInput, end: DateInput): boolean {
  const d = toDate(date)
  return isAfter(d, toDate(start)) && isBefore(d, toDate(end))
}

export { isToday, isYesterday, isTomorrow, isThisWeek, isThisMonth, isThisYear, isPast, isFuture, isBefore, isAfter, isEqual }

// ─── Differences ─────────────────────────────────────────────────────────────

export function diffInDays(a: DateInput, b: DateInput): number {
  return differenceInDays(toDate(a), toDate(b))
}

// ─── Add / Subtract ───────────────────────────────────────────────────────────

export function addTime(date: DateInput, amount: number, unit: TimeUnit): Date {
  const d = toDate(date)
  const fns = { seconds: addSeconds, minutes: addMinutes, hours: addHours, days: addDays, weeks: addWeeks, months: addMonths, years: addYears }
  return fns[unit](d, amount)
}

export function subtractTime(date: DateInput, amount: number, unit: TimeUnit): Date {
  const d = toDate(date)
  const fns = { seconds: subSeconds, minutes: subMinutes, hours: subHours, days: subDays, weeks: subWeeks, months: subMonths, years: subYears }
  return fns[unit](d, amount)
}

// ─── Boundaries ───────────────────────────────────────────────────────────────

export function startOf(date: DateInput, unit: BoundaryUnit): Date {
  const d = toDate(date)
  const fns = { day: startOfDay, week: startOfWeek, month: startOfMonth, year: startOfYear }
  return fns[unit](d)
}

export function endOf(date: DateInput, unit: BoundaryUnit): Date {
  const d = toDate(date)
  const fns = { day: endOfDay, week: endOfWeek, month: endOfMonth, year: endOfYear }
  return fns[unit](d)
}

// ─── Misc ─────────────────────────────────────────────────────────────────────

export const now = (): Date => new Date()
export const today = (): Date => startOfDay(new Date())
export const tomorrow = (): Date => startOfDay(addDays(new Date(), 1))
export const yesterday = (): Date => startOfDay(subDays(new Date(), 1))

export const toUnixTimestamp = (date: DateInput): number => Math.floor(toDate(date).getTime() / 1000)
export const fromUnixTimestamp = (timestamp: number): Date => new Date(timestamp * 1000)