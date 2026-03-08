import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card } from "@/components/ui/Card"
import { DatePicker } from "@/components/ui/DatePicker"
import { useCreateProfile } from "@/hooks/useProfile"
import { attributeTypeSchema } from "@/validations/profile"
import type { AttributeType } from "@/types"

const formSchema = z.object({
  name: z.string().min(1, "Name is required").max(128, "Name too long"),
  avatar: z.string().optional(),
  attributes: z.array(
    z.object({
      label: z.string().min(1, "Label is required").max(64),
      value: z.string().min(1, "Value is required").max(2048),
      type: attributeTypeSchema,
      order: z.number().int(),
    })
  ),
  templateIds: z.array(z.string()),
})

type FormValues = z.infer<typeof formSchema>

const ATTRIBUTE_TYPES: { label: string; value: AttributeType }[] = [
  { label: "Text", value: "text" },
  { label: "URL", value: "url" },
  { label: "Date", value: "date" },
  { label: "Long Text", value: "long_text" },
  { label: "Boolean (true/false)", value: "boolean" },
]

const BOOLEAN_HINT: Record<AttributeType, string | undefined> = {
  boolean: 'Must be "true" or "false"',
  url: "Must be a valid URL",
  date: "Must be a valid date",
  text: undefined,
  long_text: undefined,
}

type CreateProfileFormProps = {
  onSuccess?: () => void
  onCancel?: () => void
}

export function CreateProfileForm({ onSuccess, onCancel }: CreateProfileFormProps) {
  const { mutate: createProfile, isPending, error } = useCreateProfile()

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", avatar: "", attributes: [], templateIds: [] },
  })

  const { fields, append, remove } = useFieldArray({ control, name: "attributes" })
  const watchedAttributes = watch("attributes")

  function onSubmit(data: FormValues) {
    createProfile(
      { ...data, avatar: data.avatar || undefined },
      { onSuccess }
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error.message}
        </p>
      )}

      <div className="flex flex-col gap-4">
        <Input
          label="Name"
          required
          placeholder="John Doe"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Avatar URL"
          placeholder="https://example.com/avatar.jpg"
          error={errors.avatar?.message}
          {...register("avatar")}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium" style={{ color: "#b09a82" }}>Attributes</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => append({ label: "", value: "", type: "text", order: fields.length })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add field
          </Button>
        </div>

        {fields.length === 0 && (
          <p className="text-xs italic" style={{ color: '#4f4035' }}>No attributes added yet.</p>
        )}

        {fields.map((field, index) => {
          const currentType = watchedAttributes?.[index]?.type as AttributeType
          const hint = BOOLEAN_HINT[currentType]

          return (
            <Card key={field.id} padding="sm" className="" style={{ border: '1px solid #2a2318', background: 'rgba(29,26,22,0.6)' }}>
              <div className="flex flex-col gap-3">
                <div className="flex items-start gap-2">
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Label"
                      error={errors.attributes?.[index]?.label?.message}
                      {...register(`attributes.${index}.label`)}
                    />
                    <select
                      className="field-base"
                      {...register(`attributes.${index}.type`)}
                    >
                      {ATTRIBUTE_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    className="mt-0.5 transition-colors" style={{ color: '#7d6b56' }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {currentType === "date" ? (
                  <DatePicker
                    value={watchedAttributes?.[index]?.value ?? ""}
                    onChange={(iso) => setValue(`attributes.${index}.value`, iso, { shouldValidate: true })}
                    error={errors.attributes?.[index]?.value?.message}
                  />
                ) : (
                  <Input
                    placeholder={currentType === "boolean" ? "true or false" : "Value"}
                    hint={hint}
                    error={errors.attributes?.[index]?.value?.message}
                    {...register(`attributes.${index}.value`)}
                  />
                )}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isPending}>
          Create Profile
        </Button>
      </div>
    </form>
  )
}