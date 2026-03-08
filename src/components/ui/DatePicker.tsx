"use client"

import { useState, useRef, useEffect } from "react"
import { ChevronLeft, ChevronRight, Calendar, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

type DatePickerProps = {
  value:       string   // date-only: "yyyy-mm-dd"  |  datetime: "yyyy-mm-ddTHH:MM"  |  ""
  onChange:    (v: string) => void
  withTime?:   boolean
  placeholder?: string
  error?:      string
  className?:  string
}

const MONTHS   = ["January","February","March","April","May","June","July","August","September","October","November","December"]
const WEEKDAYS = ["Mo","Tu","We","Th","Fr","Sa","Su"]

function parseDate(v: string): Date | null {
  if (!v) return null
  const d = new Date(v.length === 10 ? v + "T00:00:00" : v)
  return isNaN(d.getTime()) ? null : d
}

function toDateISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`
}

function toTimeStr(d: Date): string {
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`
}

function display(v: string, withTime: boolean): string {
  const d = parseDate(v)
  if (!d) return ""
  const date = `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`
  if (!withTime) return date
  return `${date}  ${toTimeStr(d)}`
}

function daysInMonth(y: number, m: number) { return new Date(y, m+1, 0).getDate() }
function firstWeekday(y: number, m: number) { return (new Date(y, m, 1).getDay() + 6) % 7 }

export function DatePicker({ value, onChange, withTime = false, placeholder, error, className }: DatePickerProps) {
  const wrapRef  = useRef<HTMLDivElement>(null)
  const iconRef  = useRef<HTMLButtonElement>(null)

  const [open,    setOpen]    = useState(false)
  const [closing, setClosing] = useState(false)
  const [text,    setText]    = useState(display(value, withTime))
  const [mode,    setMode]    = useState<"days"|"months"|"years">("days")

  // local time string while picker is open
  const parsed      = parseDate(value)
  const [timePart,  setTimePart] = useState<string>(parsed ? toTimeStr(parsed) : "00:00")

  const today = new Date()
  const [view, setView] = useState(() => {
    const d = parsed ?? today
    return { year: d.getFullYear(), month: d.getMonth() }
  })

  useEffect(() => { setText(display(value, withTime)) }, [value, withTime])

  // ── open / close ──────────────────────────────────────────────────────────
  const [popPos, setPopPos] = useState<React.CSSProperties>({})

  function openPicker() {
    const icon = iconRef.current?.getBoundingClientRect()
    const wrap = wrapRef.current?.getBoundingClientRect()
    const anchor = icon ?? wrap
    if (!anchor) return

    const spaceBelow = window.innerHeight - anchor.bottom
    const openDown   = spaceBelow >= 340
    const right      = window.innerWidth - anchor.right

    setPopPos({
      position:        "fixed",
      zIndex:          300,
      width:           272,
      right,
      ...(openDown
        ? { top: anchor.bottom + 6, transformOrigin: "top right" }
        : { bottom: window.innerHeight - anchor.top + 6, transformOrigin: "bottom right" }),
    })

    const d = parseDate(value)
    if (d) { setView({ year: d.getFullYear(), month: d.getMonth() }); setTimePart(toTimeStr(d)) }
    setMode("days")
    setOpen(true)
    setClosing(false)
  }

  function close() {
    setClosing(true)
    setTimeout(() => { setOpen(false); setClosing(false) }, 150)
  }

  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) close()
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  // ── typed input ───────────────────────────────────────────────────────────
  function handleBlur() {
    const t = text.trim()
    if (!t) { onChange(""); return }
    // dd/mm/yyyy or dd mm yyyy or dd-mm-yyyy
    const m = t.match(/^(\d{1,2})[\/\-\s](\d{1,2})[\/\-\s](\d{4})/)
    if (m) {
      const dateISO = `${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`
      if (parseDate(dateISO)) {
        const out = withTime ? `${dateISO}T${timePart}` : dateISO
        onChange(out)
        setText(display(out, withTime))
        return
      }
    }
    setText(display(value, withTime))
  }

  // ── select a day ──────────────────────────────────────────────────────────
  function selectDay(day: number) {
    const dateISO = toDateISO(new Date(view.year, view.month, day))
    const out     = withTime ? `${dateISO}T${timePart}` : dateISO
    onChange(out)
    setText(display(out, withTime))
    if (!withTime) close()
  }

  function applyTime(t: string) {
    setTimePart(t)
    if (!value) return
    const dateISO = value.slice(0, 10)
    const out = `${dateISO}T${t}`
    onChange(out)
    setText(display(out, withTime))
  }

  const totalDays = daysInMonth(view.year, view.month)
  const startAt   = firstWeekday(view.year, view.month)
  const cells     = Array.from({ length: startAt + totalDays }, (_, i) => i < startAt ? null : i - startAt + 1)
  const years     = Array.from({ length: 121 }, (_, i) => today.getFullYear() - 100 + i)
  const todayISO  = toDateISO(today)
  const selISO    = value ? value.slice(0, 10) : ""

  const defaultPlaceholder = withTime ? "DD/MM/YYYY  HH:MM" : "DD/MM/YYYY"

  return (
    <div ref={wrapRef} className={cn("relative w-full", className)}>
      <div className="relative flex items-center">
        <input
          type="text"
          inputMode="numeric"
          placeholder={placeholder ?? defaultPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={handleBlur}
          onFocus={() => !open && openPicker()}
          style={{ paddingLeft: "0.75rem", paddingRight: "2.25rem" }}
          className={cn(
            "field-base",
            error && "border-red-500! focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]!"
          )}
        />
        <button
          ref={iconRef}
          type="button"
          tabIndex={-1}
          onClick={() => open ? close() : openPicker()}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors" style={{ color: "#7d6b56" }}
        >
          {withTime ? <Clock className="h-4 w-4" /> : <Calendar className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="text-xs text-red-400 mt-1 leading-snug">{error}</p>}

      {open && (
        <div
          style={{ ...popPos, background: "#161310", border: "1px solid #2a2318", boxShadow: "0 20px 50px rgba(0,0,0,0.8)" }}
          className={cn(
            "rounded-xl shadow-2xl overflow-hidden select-none",
            closing ? "animate-scale-out" : "animate-scale-in"
          )}
        >
          {/* Nav header */}
          <div className="flex items-center justify-between px-3 pt-3 pb-2">
            <button type="button" onClick={() => setView((v) => v.month === 0 ? { year: v.year-1, month: 11 } : { ...v, month: v.month-1 })}
              className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors" style={{ color: "#7d6b56" }}>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1">
              <button type="button" onClick={() => setMode((m) => m === "months" ? "days" : "months")}
                className="px-2 py-0.5 rounded-lg text-sm font-semibold transition-colors" style={{ color: "#f5ede0" }}>
                {MONTHS[view.month]}
              </button>
              <button type="button" onClick={() => setMode((m) => m === "years" ? "days" : "years")}
                className="px-2 py-0.5 rounded-lg text-sm font-semibold transition-colors" style={{ color: "#f5ede0" }}>
                {view.year}
              </button>
            </div>
            <button type="button" onClick={() => setView((v) => v.month === 11 ? { year: v.year+1, month: 0 } : { ...v, month: v.month+1 })}
              className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors" style={{ color: "#7d6b56" }}>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Month picker */}
          {mode === "months" && (
            <div className="grid grid-cols-3 gap-1 px-3 pb-3">
              {MONTHS.map((m, i) => (
                <button key={m} type="button" onClick={() => { setView((v) => ({ ...v, month: i })); setMode("days") }}
                  className={cn("py-1.5 rounded-lg text-xs font-medium transition-colors",
                    view.month === i ? "text-[#0e0c0a] font-semibold" : "text-[#7d6b56] hover:text-[#f5ede0]")}
                  style={view.month === i ? { background: "#e8a440" } : undefined}>
                  {m.slice(0,3)}
                </button>
              ))}
            </div>
          )}

          {/* Year picker */}
          {mode === "years" && (
            <div className="overflow-y-auto max-h-48 px-3 pb-3 flex flex-col gap-0.5">
              {years.map((y) => (
                <button key={y} type="button" onClick={() => { setView((v) => ({ ...v, year: y })); setMode("days") }}
                  className={cn("w-full text-left px-2 py-1 rounded-lg text-sm transition-colors",
                    view.year === y ? "font-semibold text-[#0e0c0a]" : "text-[#7d6b56] hover:text-[#f5ede0]")}
                  style={view.year === y ? { background: "#e8a440" } : undefined}>
                  {y}
                </button>
              ))}
            </div>
          )}

          {/* Day grid */}
          {mode === "days" && (
            <div className="px-3">
              <div className="grid grid-cols-7 mb-1">
                {WEEKDAYS.map((d) => (
                  <div key={d} className="text-center text-[10px] font-semibold py-1" style={{ color: "#4f4035", fontFamily: "var(--font-mono)" }}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-y-0.5">
                {cells.map((day, i) => {
                  if (!day) return <div key={`e-${i}`} />
                  const iso   = toDateISO(new Date(view.year, view.month, day))
                  const isTod = iso === todayISO
                  const isSel = iso === selISO
                  return (
                    <button key={day} type="button" onClick={() => selectDay(day)}
                      className={cn("h-8 w-8 mx-auto flex items-center justify-center rounded-lg text-sm transition-colors",
                        isSel  && "font-semibold text-[#0e0c0a]",
                        !isSel && isTod  && "font-semibold ring-1 ring-[rgba(232,164,64,0.4)] text-[#e8a440]",
                        !isSel && !isTod && "text-[#b09a82] hover:bg-[#231f1a] hover:text-[#f5ede0]")}>
                      {day}
                    </button>
                  )
                })}
              </div>

              {/* Time row */}
              {withTime && (
                <div className="flex items-center gap-2 mt-3 mb-1">
                  <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: "#7d6b56" }} />
                  <input
                    type="time"
                    value={timePart}
                    onChange={(e) => applyTime(e.target.value)}
                    className="field-base flex-1 text-sm"
                    style={{ paddingLeft: "0.75rem", paddingRight: "0.75rem" }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="px-3 py-2 flex items-center justify-between mt-2" style={{ borderTop: "1px solid #2a2318" }}>
            <button type="button"
              onClick={() => {
                const iso = toDateISO(today)
                const out = withTime ? `${iso}T${timePart}` : iso
                onChange(out); setText(display(out, withTime)); if (!withTime) close()
              }}
              className="text-xs transition-colors" style={{ color: "#e8a440" }}>
              Today
            </button>
            <div className="flex gap-3">
              {withTime && selISO && (
                <button type="button" onClick={close}
                  className="text-xs transition-colors" style={{ color: "#e8a440" }}>
                  Done
                </button>
              )}
              {value && (
                <button type="button" onClick={() => { onChange(""); setText(""); close() }}
                  className="text-xs transition-colors" style={{ color: "#7d6b56" }}>
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}