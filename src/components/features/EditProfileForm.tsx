import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState, useRef, useEffect } from "react"
import { GripVertical, Trash2, Plus, ChevronDown } from "lucide-react"
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext, sortableKeyboardCoordinates, useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { DatePicker } from "@/components/ui/DatePicker"
import { cn } from "@/lib/utils"
import { useUpdateProfile } from "@/hooks/useProfile"
import { attributeTypeSchema } from "@/validations/profile"
import type { AttributeType, ProfileWithDetails } from "@/types"

const ATTRIBUTE_TYPES: { label: string; value: AttributeType }[] = [
  { label: "Text",      value: "text"      },
  { label: "URL",       value: "url"       },
  { label: "Date",      value: "date"      },
  { label: "Long Text", value: "long_text" },
  { label: "Boolean",   value: "boolean"   },
]

const TYPE_PLACEHOLDERS: Partial<Record<AttributeType, string>> = {
  boolean: "true or false",
  date:    "dd/mm/yyyy or yyyy-mm-dd",
  url:     "https://…",
}

const TYPE_HINTS: Partial<Record<AttributeType, string>> = {
  boolean: 'Must be "true" or "false"',
  url:     "Must be a valid URL",
  date:    "YYYY-MM-DD format",
}

type PresetItem  = { label: string; type: AttributeType; placeholder?: string }
type PresetGroup = { group: string; items: PresetItem[] }

const ATTRIBUTE_PRESETS: PresetGroup[] = [
  { group: "Contact", items: [
    { label: "Email",      type: "url",  placeholder: "mailto:user@example.com"         },
    { label: "Phone",      type: "text", placeholder: "+1 555 000 0000"                 },
    { label: "LinkedIn",   type: "url",  placeholder: "https://linkedin.com/in/…"       },
    { label: "Twitter / X",type: "url",  placeholder: "https://x.com/…"                 },
    { label: "Website",    type: "url",  placeholder: "https://…"                        },
  ]},
  { group: "Personal", items: [
    { label: "Birthday",  type: "date" },
    { label: "City",      type: "text" },
    { label: "Company",   type: "text" },
    { label: "Job Title", type: "text" },
    { label: "Met At",    type: "text" },
  ]},
  { group: "Gaming", items: [
    { label: "Steam",         type: "url",  placeholder: "https://steamcommunity.com/id/…" },
    { label: "Discord",       type: "text", placeholder: "username#0000"                   },
    { label: "Xbox Gamertag", type: "text" },
    { label: "PSN",           type: "text" },
  ]},
  { group: "Notes", items: [
    { label: "Note",        type: "long_text" },
    { label: "Interests",   type: "long_text" },
    { label: "How We Met",  type: "long_text" },
  ]},
]

const formSchema = z.object({
  name:        z.string().min(1, "Name is required").max(128),
  avatar:      z.string().optional(),
  attributes:  z.array(z.object({
    id:    z.string().optional(),
    label: z.string().min(1, "Label required").max(64),
    value: z.string().min(1, "Value required").max(2048),
    type:  attributeTypeSchema,
    order: z.number().int(),
  })),
  templateIds: z.array(z.string()),
})
type FormValues = z.infer<typeof formSchema>

function SortableRow({ fieldId, index, register, watch, setValue, remove, errors }: {
  fieldId: string
  index:   number
  register: ReturnType<typeof useForm<FormValues>>["register"]
  watch:    ReturnType<typeof useForm<FormValues>>["watch"]
  setValue: ReturnType<typeof useForm<FormValues>>["setValue"]
  remove:   (i: number) => void
  errors:   ReturnType<typeof useForm<FormValues>>["formState"]["errors"]
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: fieldId })
  const currentType  = watch(`attributes.${index}.type`) as AttributeType
  const currentValue = watch(`attributes.${index}.value`) as string

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        border: '1px solid #2a2318',
        background: 'rgba(22,19,16,0.8)'
      }}
      className={cn(
        "flex flex-col gap-2 p-3 rounded-xl transition-shadow",
        isDragging ? "opacity-50 shadow-2xl ring-1 ring-[rgba(232,164,64,0.25)]" : ""
      )}
    >
      <div className="flex items-center gap-2">
        <button type="button" {...attributes} {...listeners}
          className="cursor-grab active:cursor-grabbing transition-colors touch-none shrink-0" style={{ color: "#4f4035" }}
          title="Drag to reorder">
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 grid grid-cols-2 gap-2">
          <Input
            placeholder="Label"
            error={errors.attributes?.[index]?.label?.message}
            {...register(`attributes.${index}.label`)}
          />
          <select className="field-base" {...register(`attributes.${index}.type`)}>
            {ATTRIBUTE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => remove(index)}
          className="transition-colors p-1 shrink-0" style={{ color: '#4f4035' }}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {currentType === "date" ? (
        <DatePicker
          value={currentValue ?? ""}
          onChange={(iso) => setValue(`attributes.${index}.value`, iso, { shouldValidate: true })}
          error={errors.attributes?.[index]?.value?.message}
        />
      ) : (
        <Input
          placeholder={TYPE_PLACEHOLDERS[currentType] ?? "Value"}
          hint={TYPE_HINTS[currentType]}
          error={errors.attributes?.[index]?.value?.message}
          {...register(`attributes.${index}.value`)}
        />
      )}
    </div>
  )
}

function PresetsDropdown({ onSelect }: { onSelect: (item: PresetItem) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen((p) => !p)}>
        Presets
        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-120 ${open ? "rotate-180" : ""}`} />
      </Button>

      {open && (
        <div className="fixed z-200 w-52 rounded-xl shadow-2xl overflow-hidden animate-scale-in"
          style={{
            background: '#161310',
            border: '1px solid #2a2318',
            boxShadow: '0 25px 50px rgba(0,0,0,0.8)',
            ...(() => {
              const btn = ref.current?.querySelector("button")
              const rect = btn?.getBoundingClientRect()
              if (!rect) return {}
              const spaceBelow = window.innerHeight - rect.bottom
              if (spaceBelow >= 280) {
                return { top: rect.bottom + 6, right: window.innerWidth - rect.right }
              }
              return { bottom: window.innerHeight - rect.top + 6, right: window.innerWidth - rect.right }
            })()
          }}
        >
          <div className="overflow-y-auto max-h-72">
            {ATTRIBUTE_PRESETS.map((group) => (
              <div key={group.group}>
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest sticky top-0" style={{ color: '#4f4035', background: '#161310', fontFamily: 'var(--font-mono)' }}>
                  {group.group}
                </div>
                {group.items.map((item) => (
                  <button key={item.label} type="button"
                    onClick={() => { onSelect(item); setOpen(false) }}
                    className="w-full text-left px-3 py-2 text-sm transition-colors flex items-center justify-between gap-2" style={{ color: '#b09a82' }}>
                    <span>{item.label}</span>
                    <span className="text-xs shrink-0" style={{ color: '#4f4035' }}>{item.type}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

type EditProfileFormProps = { profile: ProfileWithDetails; onSuccess?: () => void; onCancel?: () => void }

export function EditProfileForm({ profile, onSuccess, onCancel }: EditProfileFormProps) {
  const { mutate: updateProfile, isPending, error } = useUpdateProfile()
  const bottomRef = useRef<HTMLDivElement>(null)

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name:        profile.name,
      avatar:      profile.avatar ?? "",
      attributes:  profile.attributes.map((a) => ({ id: a.id, label: a.label, value: a.value, type: a.type, order: a.order })),
      templateIds: profile.templates.map((t) => t.id),
    },
  })

  const { fields, append, remove, move } = useFieldArray({ control, name: "attributes" })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (over && active.id !== over.id) {
      move(
        fields.findIndex((f) => f.id === active.id),
        fields.findIndex((f) => f.id === over.id)
      )
    }
  }

  function addField(preset?: PresetItem) {
    append({ label: preset?.label ?? "", value: preset?.placeholder ?? "", type: preset?.type ?? "text", order: fields.length })
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 50)
  }

  function onSubmit(data: FormValues) {
    updateProfile(
      { id: profile.id, name: data.name, avatar: data.avatar || undefined, attributes: data.attributes.map((a, i) => ({ ...a, order: i })), templateIds: data.templateIds },
      { onSuccess }
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error.message}</p>
      )}

      <Input label="Name" required placeholder="John Doe" error={errors.name?.message} {...register("name")} />
      <Input label="Avatar URL" placeholder="https://…" {...register("avatar")} />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium" style={{ color: '#b09a82' }}>Attributes</span>
          <div className="flex gap-1 items-center">
            <PresetsDropdown onSelect={addField} />
            <Button type="button" variant="ghost" size="sm" onClick={() => addField()}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
        </div>

        <div className="max-h-[40vh] overflow-y-auto flex flex-col gap-2 pr-1">
          {fields.length === 0 && (
            <p className="text-xs italic py-2 px-1" style={{ color: '#4f4035' }}>No attributes yet. Add one or pick a preset.</p>
          )}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-2">
                {fields.map((field, index) => (
                  <SortableRow
                    key={field.id}
                    fieldId={field.id}
                    index={index}
                    register={register}
                    watch={watch}
                    setValue={setValue}
                    remove={remove}
                    errors={errors}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 " style={{ borderTop: '1px solid #2a2318' }}>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>Cancel</Button>}
        <Button type="submit" isLoading={isPending}>Save Changes</Button>
      </div>
    </form>
  )
}