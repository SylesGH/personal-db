"use client"

import { useState } from "react"
import { Camera, Trash2, ChevronDown, Clock } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { cn } from "@/lib/utils"
import { timeAgo } from "@/lib/date"
import { useSnapshots, useCreateSnapshot, useDeleteSnapshot, type Snapshot } from "@/hooks/useSnapshots"
import type { ProfileWithDetails, Attribute, Relationship, Event } from "@/types"

type SnapshotData = {
  name?:              string
  attributes?:        Attribute[]
  events?:            Event[]
  relationshipsFrom?: Relationship[]
  relationshipsTo?:   Relationship[]
}

function fmtDate(d: string | Date) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}
function fmtTime(d: string | Date) {
  return new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
}
function fmtOccurred(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

// ─── Diff helpers ─────────────────────────────────────────────────────────────

type Change = { field: string; then: string; now: string }

function diffAttributes(snap: Attribute[], current: Attribute[]): Change[] {
  const allLabels = Array.from(new Set([...snap.map((a) => a.label), ...current.map((a) => a.label)]))
  return allLabels.flatMap((label) => {
    const old = snap.find((a) => a.label === label)?.value ?? ""
    const now = current.find((a) => a.label === label)?.value ?? ""
    return old !== now ? [{ field: label, then: old || "—", now: now || "—" }] : []
  })
}

function diffEvents(snap: Event[], current: Event[]): Change[] {
  const snapIds    = new Set(snap.map((e) => e.id))
  const currentIds = new Set(current.map((e) => e.id))
  const changes: Change[] = []
  // Added
  current.filter((e) => !snapIds.has(e.id)).forEach((e) =>
    changes.push({ field: "Event added", then: "—", now: `${e.title} (${fmtOccurred(e.occurredAt)})` })
  )
  // Removed
  snap.filter((e) => !currentIds.has(e.id)).forEach((e) =>
    changes.push({ field: "Event removed", then: `${e.title} (${fmtOccurred(e.occurredAt)})`, now: "—" })
  )
  // Modified title/note
  snap.filter((e) => currentIds.has(e.id)).forEach((old) => {
    const cur = current.find((e) => e.id === old.id)!
    if (old.title !== cur.title)
      changes.push({ field: "Event title", then: old.title, now: cur.title })
  })
  return changes
}

function diffRelationships(snapFrom: Relationship[], snapTo: Relationship[], curFrom: Relationship[], curTo: Relationship[]): Change[] {
  const snap    = [...snapFrom, ...snapTo]
  const current = [...curFrom,  ...curTo]
  const snapIds    = new Set(snap.map((r) => r.id))
  const currentIds = new Set(current.map((r) => r.id))
  const changes: Change[] = []

  const relLabel = (r: Relationship) => {
    const other = r.from?.name ?? r.to?.name ?? r.fromId ?? r.toId
    return `${r.type} with ${other}`
  }

  current.filter((r) => !snapIds.has(r.id)).forEach((r) =>
    changes.push({ field: "Relationship added", then: "—", now: relLabel(r) })
  )
  snap.filter((r) => !currentIds.has(r.id)).forEach((r) =>
    changes.push({ field: "Relationship removed", then: relLabel(r), now: "—" })
  )
  snap.filter((r) => currentIds.has(r.id)).forEach((old) => {
    const cur = current.find((r) => r.id === old.id)!
    if (old.type !== cur.type || old.strength !== cur.strength)
      changes.push({ field: `Relation (${old.from?.name ?? old.to?.name ?? "?"})`, then: `${old.type} · ${old.strength}`, now: `${cur.type} · ${cur.strength}` })
  })
  return changes
}

function computeAllChanges(data: SnapshotData, current: ProfileWithDetails) {
  const nameChange: Change[] = data.name !== undefined && data.name !== current.name
    ? [{ field: "Name", then: data.name, now: current.name }]
    : []

  const attrChanges = diffAttributes(data.attributes ?? [], current.attributes)
  const eventChanges = diffEvents(data.events ?? [], current.events)
  const relChanges = diffRelationships(
    data.relationshipsFrom ?? [], data.relationshipsTo ?? [],
    current.relationshipsFrom, current.relationshipsTo
  )

  const all = [...nameChange, ...attrChanges, ...eventChanges, ...relChanges]
  return { all, total: all.length }
}

// ─── Components ───────────────────────────────────────────────────────────────

function DiffRow({ change, isLast }: { change: Change; isLast: boolean }) {
  return (
    <div className={cn("flex items-start gap-1 px-1 py-1 rounded bg-amber-500/5", !isLast && "mb-0.5")}>
      <span className="flex-2 text-[11px] truncate pt-px" style={{ color: '#7d6b56' }}>{change.field}</span>
      <span className="flex-3 text-[11px] text-red-400 line-through truncate">{change.then}</span>
      <span className="flex-3 text-[11px] text-emerald-400 truncate">{change.now}</span>
    </div>
  )
}

function DiffSection({ data, current }: { data: SnapshotData; current: ProfileWithDetails }) {
  const { all } = computeAllChanges(data, current)

  if (all.length === 0) {
    return <p className="text-xs italic py-1" style={{ color: '#4f4035' }}>No changes since this snapshot.</p>
  }

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-1 px-1 pb-1">
        <span className="flex-2 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#4f4035", fontFamily: 'var(--font-mono)' }}>Field</span>
        <span className="flex-3 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#4f4035", fontFamily: 'var(--font-mono)' }}>Then</span>
        <span className="flex-3 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#4f4035", fontFamily: 'var(--font-mono)' }}>Now</span>
      </div>
      {all.map((c, i) => <DiffRow key={i} change={c} isLast={i === all.length - 1} />)}
    </div>
  )
}

function SnapshotCard({ snapshot, currentProfile, profileId }: {
  snapshot:       Snapshot
  currentProfile: ProfileWithDetails
  profileId:      string
}) {
  const [expanded, setExpanded]       = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const { mutate: deleteSnapshot, isPending } = useDeleteSnapshot(profileId)
  const data = snapshot.data as SnapshotData
  const { total } = computeAllChanges(data, currentProfile)

  return (
    <>
      <div className="rounded-xl overflow-hidden" style={{ background: '#161310', border: '1px solid #2a2318' }}>
        <div className="flex items-center gap-2 px-3 py-2">
          <Clock className="h-3 w-3 shrink-0" style={{ color: '#4f4035' }} />

          <div className="flex flex-col min-w-0 w-22.5 shrink-0">
            <span className="text-[11px] font-medium leading-tight tabular-nums" style={{ color: '#f5ede0', fontFamily: 'var(--font-mono)' }}>
              {fmtDate(snapshot.snapshotAt)}
            </span>
            <span className="text-[10px] leading-tight tabular-nums mt-0.5" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>
              {fmtTime(snapshot.snapshotAt)}
            </span>
          </div>

          <span className="text-[10px] flex-1 min-w-0 truncate" style={{ color: '#4f4035' }}>{timeAgo(snapshot.snapshotAt)}</span>

          <div className="flex items-center gap-0.5 shrink-0">
            {total > 0
              ? <Badge variant="warning" size="sm">{total} Δ</Badge>
              : <Badge variant="success" size="sm">Same</Badge>
            }
            <button onClick={() => setExpanded((p) => !p)}
              className="p-1 transition-colors" style={{ color: '#7d6b56' }}>
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", expanded && "rotate-180")} />
            </button>
            <button onClick={() => setConfirmDelete(true)} disabled={isPending}
              className="p-1 transition-colors" style={{ color: '#4f4035' }}>
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className={cn("grid transition-all duration-200", expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden">
            <div className="px-3 py-2.5" style={{ borderTop: '1px solid #2a2318' }}>
              <DiffSection data={data} current={currentProfile} />
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => { setConfirmDelete(false); deleteSnapshot(snapshot.id) }}
        title="Delete this snapshot?"
        description="This snapshot will be permanently deleted."
        confirmLabel="Delete"
        isLoading={isPending}
        variant="danger"
      />
    </>
  )
}

export function TimeMachine({ profileId, currentProfile }: {
  profileId:      string
  currentProfile: ProfileWithDetails
}) {
  const { data: snapshots = [], isLoading } = useSnapshots(profileId)
  const { mutate: createSnapshot, isPending: isCreating } = useCreateSnapshot(profileId)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-sm font-semibold" style={{ color: '#f5ede0' }}>Time Machine</span>
          <p className="text-xs mt-0.5" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>{snapshots.length} snapshot{snapshots.length !== 1 ? "s" : ""}</p>
        </div>
        <Button variant="outline" size="sm" isLoading={isCreating} onClick={() => createSnapshot()}>
          <Camera className="h-3.5 w-3.5" /> Snapshot
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {[0, 1].map((i) => <div key={i} className="h-10 rounded-xl skeleton" />)}
        </div>
      ) : snapshots.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 rounded-xl text-center" style={{ border: '1px dashed #2a2318', borderRadius: '0.75rem' }}>
          <Camera className="h-5 w-5" style={{ color: '#2a2318' }} />
          <p className="text-xs" style={{ color: '#7d6b56' }}>No snapshots yet</p>
          <p className="text-xs" style={{ color: '#4f4035' }}>Click Snapshot to save the current state</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {snapshots.map((snap) => (
            <SnapshotCard key={snap.id} snapshot={snap} currentProfile={currentProfile} profileId={profileId} />
          ))}
        </div>
      )}
    </div>
  )
}