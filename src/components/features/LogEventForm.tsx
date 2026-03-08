"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { DatePicker } from "@/components/ui/DatePicker"
import { useCreateEvent } from "@/hooks/useEvents"

const formSchema = z.object({
  title:     z.string().min(1, "Title is required").max(256),
  note:      z.string().max(4096).optional(),
  occurredAt: z.string().min(1, "Date and time required"),
})
type FormValues = z.infer<typeof formSchema>

function nowDatetime(): string {
  const d   = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function LogEventForm({ profileId, onSuccess, onCancel }: {
  profileId:  string
  onSuccess?: () => void
  onCancel?:  () => void
}) {
  const { mutate: createEvent, isPending, error } = useCreateEvent()
  const [dt, setDt] = useState(nowDatetime())

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", note: "", occurredAt: nowDatetime() },
  })

  function onSubmit(data: FormValues) {
    createEvent(
      { profileId, title: data.title, note: data.note || undefined, occurredAt: new Date(data.occurredAt).toISOString() },
      { onSuccess }
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {error && (
        <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error.message}</p>
      )}

      <Input
        label="Title"
        required
        placeholder="Had coffee, called, met at conference…"
        error={errors.title?.message}
        {...register("title")}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium" style={{ color: '#b09a82' }}>
          Note <span className="font-normal" style={{ color: "#4f4035" }}>(optional)</span>
        </label>
        <textarea
          rows={3}
          placeholder="What did you talk about? Any follow-ups?"
          className="field-base resize-none"
          {...register("note")}
        />
        {errors.note && <p className="text-xs text-red-400">{errors.note.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium" style={{ color: '#b09a82' }}>When <span className="text-red-400">*</span></label>
        <DatePicker
          withTime
          value={dt}
          onChange={(v) => { setDt(v); setValue("occurredAt", v, { shouldValidate: true }) }}
          error={errors.occurredAt?.message}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>Cancel</Button>}
        <Button type="submit" isLoading={isPending}>Log Interaction</Button>
      </div>
    </form>
  )
}