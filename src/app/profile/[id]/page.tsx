"use client"

import { useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Pencil, Trash2, Plus, GripVertical } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card, CardHeader, CardBody } from "@/components/ui/Card"
import { Modal } from "@/components/ui/Modal"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { SmartRenderer } from "@/components/widgets/SmartRenderer"
import { Timeline } from "@/components/features/Timeline"
import { ProfileHeroCard } from "@/components/features/ProfileHeroCard"
import { RelationshipBadge } from "@/components/features/RelationshipBadge"
import { EditProfileForm } from "@/components/features/EditProfileForm"
import { LogEventForm } from "@/components/features/LogEventForm"
import { AddRelationshipForm } from "@/components/features/AddRelationshipForm"
import { TimeMachine } from "@/components/features/TimeMachine"
import { MediaWidget } from "@/components/features/MediaWidget"
import { useProfile, useDeleteProfile } from "@/hooks/useProfile"
import { PageHeader } from "@/components/ui/PageHeader"
import { cn } from "@/lib/utils"

type ModalType = "edit" | "log" | "relationship" | null

// ── Widget panel IDs (drag-drop order) ─────────────────────────────────────

type PanelId = "attributes" | "timeline" | "relationships" | "media" | "timemachine"

const PANEL_LABELS: Record<PanelId, string> = {
  attributes:   "Attributes",
  timeline:     "Timeline",
  relationships:"Relationships",
  media:        "Media",
  timemachine:  "Time Machine",
}

const STORAGE_KEY = "omni:profile-panel-order"

function loadOrder(): PanelId[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
    if (Array.isArray(saved)) return saved as PanelId[]
  } catch {}
  return ["attributes", "media", "timeline", "relationships", "timemachine"]
}

function saveOrder(order: PanelId[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(order)) } catch {}
}

// ── Draggable panel shell ──────────────────────────────────────────────────

function DraggablePanel({
  id, dragId, overDragId, onDragStart, onDragOver, onDrop,
  children,
}: {
  id:         PanelId
  dragId:     PanelId | null
  overDragId: PanelId | null
  onDragStart:(id: PanelId) => void
  onDragOver: (id: PanelId) => void
  onDrop:     () => void
  children:   React.ReactNode
}) {
  const isDragging = dragId === id
  const isOver     = overDragId === id && dragId !== id

  return (
    <div
      draggable
      onDragStart={() => onDragStart(id)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(id) }}
      onDrop={(e) => { e.preventDefault(); onDrop() }}
      className={cn(
        "transition-all duration-150",
        isDragging && "opacity-40 scale-[0.98]",
        isOver     && "rounded-xl ring-2 ring-[#e8a440]/30",
      )}
    >
      {children}
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <>
      <PageHeader title="" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div className="rounded-2xl p-5 flex flex-col gap-4" style={{ background: "#161310", border: "1px solid #2a2318" }}>
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-full skeleton" />
            <div className="flex flex-col gap-2 flex-1">
              <div className="h-5 w-40 rounded skeleton" />
              <div className="h-3.5 w-24 rounded skeleton" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-xl skeleton" />
          <div className="h-80 rounded-xl skeleton" />
        </div>
      </div>
    </>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { id }   = useParams<{ id: string }>()
  const router   = useRouter()
  const { data: profile, isLoading, isError } = useProfile(id)
  const { mutate: deleteProfile, isPending: isDeleting } = useDeleteProfile()
  const [modal,         setModal]         = useState<ModalType>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Drag-and-drop panel order
  const [order,       setOrder]       = useState<PanelId[]>(loadOrder)
  const [dragging,    setDragging]    = useState<PanelId | null>(null)
  const [dragOver,    setDragOver]    = useState<PanelId | null>(null)

  const handleDrop = useCallback(() => {
    if (!dragging || !dragOver || dragging === dragOver) { setDragging(null); setDragOver(null); return }
    setOrder((prev) => {
      const next  = [...prev]
      const fromI = next.indexOf(dragging)
      const toI   = next.indexOf(dragOver)
      next.splice(fromI, 1)
      next.splice(toI, 0, dragging)
      saveOrder(next)
      return next
    })
    setDragging(null)
    setDragOver(null)
  }, [dragging, dragOver])

  function handleBack() {
    if (window.history.length > 1) router.back()
    else router.push("/")
  }

  if (isLoading) return <ProfileSkeleton />

  if (isError || !profile) {
    return (
      <>
        <PageHeader title="Profile not found" onBack={handleBack} />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 flex flex-col items-center gap-3 animate-fade-in">
          <span className="text-5xl">🫠</span>
          <p className="text-[#7d6b56]">This profile doesn't exist or was deleted.</p>
        </div>
      </>
    )
  }

  // TypeScript loses narrowing inside nested functions — assign const so narrowing holds everywhere
  const p = profile

  const allRelationships = [...p.relationshipsFrom, ...p.relationshipsTo]

  // ── Render panel content ─────────────────────────────────────────────────

  function renderPanel(panelId: PanelId) {
    switch (panelId) {

      case "attributes":
        return (
          <Card>
            <CardHeader>
              <span className="text-sm font-semibold text-[#f5ede0]">Attributes</span>
              <Button variant="ghost" size="sm" onClick={() => setModal("edit")}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
            </CardHeader>
            <CardBody>
              {p.attributes.length === 0 ? (
                <div className="flex flex-col items-center py-6 gap-2 text-center">
                  <p className="text-sm text-[#7d6b56]">No attributes yet</p>
                  <button onClick={() => setModal("edit")} className="text-xs transition-colors" style={{ color: "#e8a440" }}>
                    Add fields in Edit Profile →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[...p.attributes]
                    .sort((a, b) => a.order - b.order)
                    .map((attr) => <SmartRenderer key={attr.id} attribute={attr} />)}
                </div>
              )}
            </CardBody>
          </Card>
        )

      case "media":
        return (
          <Card>
            <CardHeader>
              <span className="text-sm font-semibold text-[#f5ede0]">Media</span>
            </CardHeader>
            <CardBody>
              <MediaWidget profileId={p.id} />
            </CardBody>
          </Card>
        )

      case "timeline":
        return (
          <Card>
            <CardHeader>
              <span className="text-sm font-semibold text-[#f5ede0]">Timeline</span>
              <Button variant="ghost" size="sm" onClick={() => setModal("log")}>
                <Plus className="h-3.5 w-3.5" /> Log
              </Button>
            </CardHeader>
            <CardBody>
              {p.events.length === 0 ? (
                <div className="flex flex-col items-center py-6 gap-2 text-center">
                  <p className="text-sm text-[#7d6b56]">No interactions logged</p>
                  <button onClick={() => setModal("log")} className="text-xs transition-colors" style={{ color: "#e8a440" }}>
                    Log your first interaction →
                  </button>
                </div>
              ) : (
                <Timeline events={p.events} profileId={p.id} />
              )}
            </CardBody>
          </Card>
        )

      case "relationships":
        return (
          <Card>
            <CardHeader>
              <span className="text-sm font-semibold text-[#f5ede0]">Relationships</span>
              <Button variant="ghost" size="sm" onClick={() => setModal("relationship")}>
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </CardHeader>
            <CardBody>
              {allRelationships.length === 0 ? (
                <div className="flex flex-col items-center py-6 gap-2 text-center">
                  <p className="text-sm text-[#7d6b56]">No relationships yet</p>
                  <button onClick={() => setModal("relationship")} className="text-xs transition-colors" style={{ color: "#e8a440" }}>
                    Add one →
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {allRelationships.map((rel) => (
                    <RelationshipBadge
                      key={rel.id}
                      relationship={rel}
                      perspective={p}
                      onClick={() => {
                        const otherId = rel.from?.id === p.id ? rel.to?.id : rel.from?.id
                        if (otherId) router.push(`/profile/${otherId}`)
                      }}
                    />
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        )

      case "timemachine":
        return (
          <Card>
            <CardBody>
              <TimeMachine profileId={p.id} currentProfile={p} />
            </CardBody>
          </Card>
        )
    }
  }

  // Left column: attributes + media  Right column: relationships + timemachine  Full-width: timeline
  // But since user can reorder, we split into left (first 3) and right (last 2) dynamically
  const leftPanels  = order.slice(0, 3)
  const rightPanels = order.slice(3)

  return (
    <>
      <PageHeader
        title={p.name}
        onBack={handleBack}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setModal("edit")}>
              <Pencil className="h-3.5 w-3.5" /><span className="hidden sm:inline">Edit</span>
            </Button>
            <Button variant="danger" size="sm" isLoading={isDeleting} onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" /><span className="hidden sm:inline">Delete</span>
            </Button>
          </div>
        }
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6 animate-fade-in">
        <ProfileHeroCard profile={p} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Main column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {leftPanels.map((panelId) => (
              <DraggablePanel
                key={panelId}
                id={panelId}
                dragId={dragging}
                overDragId={dragOver}
                onDragStart={setDragging}
                onDragOver={setDragOver}
                onDrop={handleDrop}
              >
                {renderPanel(panelId)}
              </DraggablePanel>
            ))}
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-4">
            {rightPanels.map((panelId) => (
              <DraggablePanel
                key={panelId}
                id={panelId}
                dragId={dragging}
                overDragId={dragOver}
                onDragStart={setDragging}
                onDragOver={setDragOver}
                onDrop={handleDrop}
              >
                {renderPanel(panelId)}
              </DraggablePanel>
            ))}
          </div>
        </div>
      </main>

      <Modal open={modal === "edit"} onClose={() => setModal(null)} title="Edit Profile" maxWidth="lg">
        <EditProfileForm profile={p} onSuccess={() => setModal(null)} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={modal === "log"} onClose={() => setModal(null)} title="Log Interaction">
        <LogEventForm profileId={p.id} onSuccess={() => setModal(null)} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={modal === "relationship"} onClose={() => setModal(null)} title="Add Relationship">
        <AddRelationshipForm profileId={p.id} onSuccess={() => setModal(null)} onCancel={() => setModal(null)} />
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => { setConfirmDelete(false); deleteProfile(id, { onSuccess: () => router.push("/") }) }}
        title={`Delete ${p.name}?`}
        description="All their data — attributes, timeline, relationships, and snapshots — will be permanently deleted."
        confirmLabel="Delete"
        isLoading={isDeleting}
        variant="danger"
      />
    </>
  )
}