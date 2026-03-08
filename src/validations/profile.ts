import { z } from "zod";

// ─── Attribute ────────────────────────────────────────────────────────────────

export const attributeTypeSchema = z.enum([
	"text",
	"url",
	"date",
	"long_text",
	"boolean",
]);

export const attributeSchema = z.object({
	id: z.string().optional(),
	label: z.string().min(1, "Label is required").max(64, "Label too long"),
	value: z.string().min(1, "Value is required").max(2048, "Value too long"),
	type: attributeTypeSchema,
	order: z.number().int().default(0),
});

export const attributeUrlSchema = attributeSchema.superRefine((data, ctx) => {
	if (data.type === "url") {
		try {
			new URL(
				data.value.startsWith("http")
					? data.value
					: `https://${data.value}`,
			);
		} catch {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Invalid URL",
				path: ["value"],
			});
		}
	}
	if (data.type === "date") {
		if (isNaN(Date.parse(data.value))) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Invalid date",
				path: ["value"],
			});
		}
	}
	if (data.type === "boolean") {
		if (!["true", "false"].includes(data.value.toLowerCase())) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Must be true or false",
				path: ["value"],
			});
		}
	}
});

// ─── Profile ──────────────────────────────────────────────────────────────────

export const createProfileSchema = z.object({
	name: z.string().min(1, "Name is required").max(128, "Name too long"),
	avatar: z.string().url("Invalid avatar URL").optional().or(z.literal("")),
	attributes: z.array(attributeUrlSchema).default([]),
	templateIds: z.array(z.string().uuid()).default([]),
});

export const updateProfileSchema = createProfileSchema.partial().extend({
	id: z.string().uuid(),
});

// ─── Relationship ─────────────────────────────────────────────────────────────

const relationshipBaseSchema = z.object({
	fromId: z.string().uuid(),
	toId: z.string().uuid(),
	type: z.string().min(1, "Type is required").max(64),
	strength: z.number().int().min(1).max(100).default(50),
	note: z.string().max(512).optional(),
});

export const createRelationshipSchema = relationshipBaseSchema.refine(
	(data) => data.fromId !== data.toId,
	{
		message: "A profile cannot have a relationship with itself",
		path: ["toId"],
	},
);

export const updateRelationshipSchema = relationshipBaseSchema
	.partial()
	.extend({ id: z.string().uuid() })
	.refine((data) => !data.fromId || !data.toId || data.fromId !== data.toId, {
		message: "A profile cannot have a relationship with itself",
		path: ["toId"],
	});

// ─── Event ────────────────────────────────────────────────────────────────────

export const createEventSchema = z.object({
	profileId: z.string().uuid(),
	title: z.string().min(1, "Title is required").max(256),
	note: z.string().max(4096).optional(),
	occurredAt: z
		.string()
		.refine((v) => !isNaN(Date.parse(v)), { message: "Invalid date" }),
});

export const updateEventSchema = createEventSchema.partial().extend({
	id: z.string().uuid(),
});

// ─── Template ─────────────────────────────────────────────────────────────────

export const templateFieldSchema = z.object({
	id: z.string(),
	label: z.string().min(1).max(64),
	type: attributeTypeSchema,
	placeholder: z.string().optional(),
	required: z.boolean().default(false),
});

export const createTemplateSchema = z.object({
	name: z.string().min(1, "Name is required").max(64),
	description: z.string().max(256).optional(),
	fields: z
		.array(templateFieldSchema)
		.min(1, "At least one field is required"),
});

export const updateTemplateSchema = createTemplateSchema.partial().extend({
	id: z.string().uuid(),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateRelationshipInput = z.infer<typeof createRelationshipSchema>;
export type UpdateRelationshipInput = z.infer<typeof updateRelationshipSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type AttributeInput = z.infer<typeof attributeUrlSchema>;
