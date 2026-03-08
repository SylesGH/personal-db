"use client"

import { useState, useRef, useCallback } from "react"
import { Upload, X, Play, Music, FileText, Trash2, ExternalLink, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "@/components/ui/ConfirmDialog"
import { useMedia, useUploadMedia, useDeleteMedia, type MediaItem } from "@/hooks/useMedia"

function mediaCategory(mime: string): "image" | "video" | "audio" | "other" {
  if (mime.startsWith("image/")) return "image"
  if (mime.startsWith("video/")) return "video"
  if (mime.startsWith("audio/")) return "audio"
  return "other"
}

function fmtSize(bytes: number): string {
  if (bytes < 1024)       return `${bytes} B`
  if (bytes < 1024 ** 2)  return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 ** 3)  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`
}

function DropZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length) onFiles(files)
  }, [onFiles])

  const dragStyle = dragging
    ? { borderColor: "#e8a440", background: "rgba(232,164,64,0.05)" }
    : { borderColor: "#2a2318" }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "border-2 border-dashed rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-all duration-150",
        dragging ? "" : ""
      )}
      style={dragStyle}
    >
      <Upload className={cn("h-6 w-6 transition-colors", dragging ? "text-[#e8a440]" : "text-[#4f4035]")} />
      <p className="text-sm" style={{ color: "#7d6b56" }}>Drop files here or <span className="" style={{ color: "#e8a440" }}>browse</span></p>
      <p className="text-xs" style={{ color: "#4f4035" }}>Images, video, audio, documents — anything</p>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="*/*"
        className="hidden"
        onChange={(e) => { const f = Array.from(e.target.files ?? []); if (f.length) onFiles(f) }}
      />
    </div>
  )
}

function Thumb({ item, onOpen, onDelete }: {
  item:     MediaItem
  onOpen:   (item: MediaItem) => void
  onDelete: (item: MediaItem) => void
}) {
  const cat = mediaCategory(item.mimeType)
  const [hovering, setHovering] = useState(false)

  return (
    <div
      className="relative rounded-xl overflow-hidden aspect-square cursor-pointer" style={{ background: "#1d1a16", border: "1px solid #2a2318" }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={() => onOpen(item)}
    >
      {cat === "image" && <img src={item.url} alt={item.originalName} className="w-full h-full object-cover" />}
      {cat === "video" && <div className="w-full h-full flex items-center justify-center" style={{ background: "#161310" }}><Play className="h-8 w-8" style={{ color: "#4f4035" }} /></div>}
      {cat === "audio" && <div className="w-full h-full flex items-center justify-center" style={{ background: "#161310" }}><Music className="h-8 w-8" style={{ color: "#4f4035" }} /></div>}
      {cat === "other" && <div className="w-full h-full flex items-center justify-center" style={{ background: "#161310" }}><FileText className="h-8 w-8" style={{ color: "#4f4035" }} /></div>}

      <div className={cn(
        "absolute inset-0 bg-black/60 flex flex-col items-start justify-end p-2 gap-1 transition-opacity duration-150",
        hovering ? "opacity-100" : "opacity-0"
      )}>
        <p className="text-[10px] leading-tight line-clamp-2 flex-1" style={{ color: "#f5ede0" }}>{item.caption || item.originalName}</p>
        <div className="flex gap-1 w-full justify-between items-center">
          <span className="text-[10px]" style={{ color: "#7d6b56" }}>{fmtSize(item.size)}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item) }}
            className="p-1 transition-colors" style={{ color: "#7d6b56" }}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function Lightbox({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const cat = mediaCategory(item.mimeType)

  return (
    <div
      className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 animate-fade-in"
      style={{ zIndex: 500 }}
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full max-h-[90vh] flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium" style={{ color: "#f5ede0" }}>{item.originalName}</span>
            {item.caption && <span className="text-xs" style={{ color: "#7d6b56" }}>{item.caption}</span>}
          </div>
          <div className="flex gap-2">
            <a href={item.url} target="_blank" rel="noreferrer"
              className="p-1.5 rounded-lg transition-colors" style={{ color: "#7d6b56" }}>
              <ExternalLink className="h-4 w-4" />
            </a>
            <button onClick={onClose}
              className="p-1.5 rounded-lg transition-colors" style={{ color: "#7d6b56" }}>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden flex items-center justify-center max-h-[80vh]" style={{ background: "#161310" }}>
          {cat === "image" && <img src={item.url} alt={item.originalName} className="max-h-[80vh] max-w-full object-contain" />}
          {cat === "video" && <video src={item.url} controls className="max-h-[80vh] max-w-full" />}
          {cat === "audio" && (
            <div className="p-8 flex flex-col items-center gap-4">
              <Music className="h-12 w-12" style={{ color: "#4f4035" }} />
              <audio src={item.url} controls className="w-full" />
            </div>
          )}
          {cat === "other" && (
            <div className="p-8 flex flex-col items-center gap-4">
              <FileText className="h-12 w-12" style={{ color: "#4f4035" }} />
              <p className="text-sm" style={{ color: "#7d6b56" }}>{item.originalName}</p>
              <a href={item.url} download className="text-sm hover:underline" style={{ color: "#e8a440" }}>Download</a>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 px-1 text-xs" style={{ color: "#4f4035", fontFamily: "var(--font-mono)" }}>
          <span>{fmtSize(item.size)}</span>
          <span>{item.mimeType}</span>
          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  )
}

export function MediaWidget({ profileId }: { profileId: string }) {
  const { data: items = [], isLoading } = useMedia(profileId)
  const { mutate: upload, isPending }   = useUploadMedia()
  const { mutate: remove }              = useDeleteMedia()
  const [lightbox, setLightbox]         = useState<MediaItem | null>(null)
  const [toDelete, setToDelete]         = useState<MediaItem | null>(null)

  function handleFiles(files: File[]) {
    files.forEach((file) => {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("profileId", profileId)
      upload(fd)
    })
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {[...Array(4)].map((_, i) => <div key={i} className="aspect-square rounded-xl skeleton" />)}
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <DropZone onFiles={handleFiles} />

        {isPending && (
          <div className="flex items-center gap-2 text-xs" style={{ color: "#7d6b56" }}>
            <div className="h-3 w-3 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#3d3328", borderTopColor: "#e8a440" }} />
            Uploading…
          </div>
        )}

        {items.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {items.map((item) => (
              <Thumb key={item.id} item={item} onOpen={setLightbox} onDelete={setToDelete} />
            ))}
          </div>
        )}

        {items.length === 0 && !isPending && (
          <div className="flex flex-col items-center gap-1.5 py-4 text-center">
            <ImageIcon className="h-6 w-6" style={{ color: "#2a2318" }} />
            <p className="text-xs" style={{ color: "#4f4035" }}>No media yet — drop files above</p>
          </div>
        )}
      </div>

      {lightbox && <Lightbox item={lightbox} onClose={() => setLightbox(null)} />}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => { if (toDelete) remove(toDelete.id); setToDelete(null) }}
        title="Delete this file?"
        description="The file will be permanently deleted."
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  )
}