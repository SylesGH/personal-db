import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState } from "react"
import { Search, Link } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Avatar } from "@/components/ui/Avatar"
import { useProfile, useProfiles } from "@/hooks/useProfile"
import { cn } from "@/lib/utils"
import { useCreateRelationship } from "@/hooks/useRelationships"
import type { ProfileSummary } from "@/types"

const RELATIONSHIP_TYPES = [
  "Friend", "Close Friend", "Family", "Partner", "Ex",
  "Coworker", "Manager", "Mentor", "Mentee",
  "Acquaintance", "Classmate", "Neighbor", "Rival", "Enemy",
]

const formSchema = z.object({
  toId:       z.string().uuid("Select a person"),
  type:       z.string().min(1).max(64),
  customType: z.string().max(64).optional(),
  strength:   z.number().int().min(1).max(100),
  note:       z.string().max(512).optional(),
})
type FormValues = z.infer<typeof formSchema>

// Neutral intensity — avoids implying positive/negative valence
function getIntensityLabel(v: number): string {
  if (v >= 80) return "Very High"
  if (v >= 60) return "High"
  if (v >= 40) return "Medium"
  if (v >= 20) return "Low"
  return "Very Low"
}

function getIntensityHint(v: number): string {
  if (v >= 80) return "A dominant force in your life — positive or negative"
  if (v >= 60) return "Significant and frequently on your mind"
  if (v >= 40) return "Some presence, moderate importance"
  if (v >= 20) return "Occasional contact, little weight"
  return "Nearly off your radar"
}

export function AddRelationshipForm({ profileId, onSuccess, onCancel }: {
  profileId: string
  onSuccess?: () => void
  onCancel?:  () => void
}) {
  const { data: profiles = [] }                          = useProfiles()
  const { data: currentProfile }                         = useProfile(profileId)
  const { mutate: createRelationship, isPending, error } = useCreateRelationship()
  const [search, setSearch]   = useState("")
  const [selected, setSelected] = useState<ProfileSummary | null>(null)

  const existingRelIds = new Set([
    ...(currentProfile?.relationshipsFrom.map((r) => r.toId)   ?? []),
    ...(currentProfile?.relationshipsTo.map((r)   => r.fromId) ?? []),
  ])

  // Split candidates: unconnected first (selectable), connected last (disabled)
  const allCandidates = profiles
    .filter((p) => p.id !== profileId && p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aEx = existingRelIds.has(a.id) ? 1 : 0
      const bEx = existingRelIds.has(b.id) ? 1 : 0
      return aEx - bEx || a.name.localeCompare(b.name)
    })

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { toId: "", type: "Friend", customType: "", strength: 50, note: "" },
  })

  const watchedType     = watch("type")
  const watchedStrength = watch("strength")

  function selectProfile(p: ProfileSummary) {
    if (existingRelIds.has(p.id)) return
    setSelected(p)
    setValue("toId", p.id, { shouldValidate: true })
    setSearch("")
  }

  function onSubmit(data: FormValues) {
    const type = data.type === "Custom" ? (data.customType ?? "Custom") : data.type
    createRelationship(
      { fromId: profileId, toId: data.toId, type, strength: data.strength, note: data.note || undefined },
      { onSuccess }
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error.message}</p>
      )}

      {/* Person picker */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium" style={{ color: "#b09a82" }}>Person <span className="text-red-400">*</span></label>
        {selected ? (
          <div className="flex items-center gap-3 p-3 rounded-lg " style={{ background: '#1d1a16', border: '1px solid rgba(232,164,64,0.3)', borderRadius: '0.5rem' }}>
            <Avatar src={selected.avatar} name={selected.name} size="sm" />
            <span className="text-sm flex-1" style={{ color: '#f5ede0' }}>{selected.name}</span>
            <button type="button" onClick={() => { setSelected(null); setValue("toId", "") }}
              className="text-xs transition-colors" style={{ color: '#7d6b56' }}>
              Change
            </button>
          </div>
        ) : (
          <>
            <Input
              leftIcon={<Search className="h-4 w-4" />}
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search.length > 0 && (
              <div className="flex flex-col rounded-xl overflow-hidden max-h-48 overflow-y-auto" style={{ border: '1px solid #2a2318', background: '#161310' }}>
                {allCandidates.length === 0 ? (
                  <p className="text-sm px-3 py-3 italic" style={{ color: '#7d6b56' }}>No profiles found</p>
                ) : allCandidates.map((p) => {
                  const hasRel = existingRelIds.has(p.id)
                  return (
                    <button key={p.id} type="button"
                      onClick={() => selectProfile(p)}
                      disabled={hasRel}
className={cn(
                        "flex items-center gap-3 px-3 py-2.5 text-left transition-colors",
                        hasRel
                          ? "opacity-40 cursor-not-allowed"
                          : "cursor-pointer hover:bg-[#1d1a16]"
                        )}
                    >
                      <Avatar src={p.avatar} name={p.name} size="xs" />
                      <span className="text-sm flex-1" style={{ color: '#f5ede0' }}>{p.name}</span>
                      {hasRel && (
                        <span className="flex items-center gap-1 text-[10px]" style={{ color: "#7d6b56" }}>
                          <Link className="h-3 w-3" /> Connected
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </>
        )}
        {errors.toId && <p className="text-xs text-red-400">{errors.toId.message}</p>}
      </div>

      {/* Type */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium" style={{ color: "#b09a82" }}>Type <span className="text-red-400">*</span></label>
        <select className="field-base" {...register("type")}>
          {RELATIONSHIP_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          <option value="Custom">Custom…</option>
        </select>
      </div>

      {watchedType === "Custom" && (
        <Input placeholder="e.g. Gym buddy, Business partner…" error={errors.customType?.message} {...register("customType")} />
      )}

      {/* Intensity */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium" style={{ color: "#b09a82" }}>Intensity</label>
          <span className="text-sm">
            <span className="" style={{ color: '#f5ede0' }}>{getIntensityLabel(watchedStrength)}</span>
            <span className="ml-1.5 text-xs tabular-nums" style={{ color: '#4f4035', fontFamily: 'var(--font-mono)' }}>({watchedStrength})</span>
          </span>
        </div>
        <input type="range" min={1} max={100} className="w-full" {...register("strength", { valueAsNumber: true })} />
        <p className="text-xs leading-snug" style={{ color: '#7d6b56' }}>{getIntensityHint(watchedStrength)}</p>
      </div>

      {/* Note */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium" style={{ color: '#b09a82' }}>
          Note <span style={{ color: "#4f4035" }} className="font-normal">(optional)</span>
        </label>
        <textarea rows={3} placeholder="Context, history, how you know them…"
          className="field-base w-full resize-none" {...register("note")} />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>Cancel</Button>}
        <Button type="submit" isLoading={isPending}>Add Relationship</Button>
      </div>
    </form>
  )
}