import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import {
	useDeleteRelationship,
	useUpdateRelationship,
} from "@/hooks/useRelationships";
import type { ProfileWithDetails, Relationship } from "@/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const RELATIONSHIP_TYPES = [
	"Friend",
	"Close Friend",
	"Family",
	"Coworker",
	"Manager",
	"Mentor",
	"Mentee",
	"Acquaintance",
	"Classmate",
	"Neighbor",
];

const editSchema = z.object({
	type: z.string().min(1).max(64),
	customType: z.string().max(64).optional(),
	strength: z.number().int().min(1).max(100),
	note: z.string().max(512).optional(),
});
type EditValues = z.infer<typeof editSchema>;

function EditRelationshipForm({
	relationship,
	profileId,
	onSuccess,
	onCancel,
}: {
	relationship: Relationship;
	profileId: string;
	onSuccess?: () => void;
	onCancel?: () => void;
}) {
	const { mutate, isPending, error } = useUpdateRelationship();
	const isCustom = !RELATIONSHIP_TYPES.includes(relationship.type);

	const {
		register,
		handleSubmit,
		watch,
		formState: { errors },
	} = useForm<EditValues>({
		resolver: zodResolver(editSchema),
		defaultValues: {
			type: isCustom ? "Custom" : relationship.type,
			customType: isCustom ? relationship.type : "",
			strength: relationship.strength,
			note: relationship.note ?? "",
		},
	});

	const watchedType = watch("type");
	const watchedStrength = watch("strength");

	function getIntensityLabel(v: number) {
		if (v >= 80) return "Very close";
		if (v >= 60) return "Close";
		if (v >= 40) return "Moderate";
		if (v >= 20) return "Distant";
		return "Barely";
	}

	function onSubmit(data: EditValues) {
		const type =
			data.type === "Custom" ? (data.customType ?? "Custom") : data.type;
		mutate(
			{
				id: relationship.id,
				profileId,
				type,
				strength: data.strength,
				note: data.note || undefined,
			},
			{ onSuccess },
		);
	}

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
			{error && (
				<p
					className="text-sm px-3 py-2 rounded-lg"
					style={{
						color: "#f87171",
						background: "rgba(248,113,113,0.08)",
						border: "1px solid rgba(248,113,113,0.15)",
					}}
				>
					{error.message}
				</p>
			)}

			<div className="flex flex-col gap-1.5">
				<label
					className="text-sm font-medium"
					style={{ color: "#b09a82" }}
				>
					Type
				</label>
				<select className="field-base" {...register("type")}>
					{RELATIONSHIP_TYPES.map((t) => (
						<option key={t} value={t}>
							{t}
						</option>
					))}
					<option value="Custom">Custom…</option>
				</select>
			</div>

			{watchedType === "Custom" && (
				<div className="flex flex-col gap-1.5">
					<label
						className="text-sm font-medium"
						style={{ color: "#b09a82" }}
					>
						Custom type
					</label>
					<input
						className="field-base"
						placeholder="e.g. Gym buddy"
						{...register("customType")}
					/>
				</div>
			)}

			<div className="flex flex-col gap-2">
				<div className="flex items-center justify-between">
					<label
						className="text-sm font-medium"
						style={{ color: "#b09a82" }}
					>
						Intensity
					</label>
					<span
						className="text-sm"
						style={{
							color: "#7d6b56",
							fontFamily: "var(--font-mono)",
						}}
					>
						{watchedStrength} —{" "}
						<span style={{ color: "#e8a440" }}>
							{getIntensityLabel(watchedStrength)}
						</span>
					</span>
				</div>
				<input
					type="range"
					min={1}
					max={100}
					className="w-full"
					{...register("strength", { valueAsNumber: true })}
				/>
				<div
					className="flex justify-between text-xs"
					style={{ color: "#4f4035", fontFamily: "var(--font-mono)" }}
				>
					<span>Barely</span>
					<span>Distant</span>
					<span>Moderate</span>
					<span>Very close</span>
				</div>
			</div>

			<div className="flex flex-col gap-1.5">
				<label
					className="text-sm font-medium"
					style={{ color: "#b09a82" }}
				>
					Note{" "}
					<span className="font-normal" style={{ color: "#4f4035" }}>
						(optional)
					</span>
				</label>
				<textarea
					rows={3}
					className="field-base w-full resize-none"
					{...register("note")}
				/>
			</div>

			<div className="flex gap-2 justify-end pt-1">
				{onCancel && (
					<Button
						type="button"
						variant="ghost"
						onClick={onCancel}
						disabled={isPending}
					>
						Cancel
					</Button>
				)}
				<Button type="submit" isLoading={isPending}>
					Save Changes
				</Button>
			</div>
		</form>
	);
}

function getIntensityLabel(strength: number) {
	if (strength >= 80) return "Very close";
	if (strength >= 60) return "Close";
	if (strength >= 40) return "Moderate";
	if (strength >= 20) return "Distant";
	return "Barely";
}

function getIntensityColor(strength: number): string {
	if (strength >= 60) return "#e8a440";
	if (strength >= 40) return "#b09a82";
	return "#7d6b56";
}

type RelationshipBadgeProps = {
	relationship: Relationship;
	perspective: ProfileWithDetails;
	onClick?: () => void;
	className?: string;
};

export function RelationshipBadge({
	relationship,
	perspective,
	onClick,
	className,
}: RelationshipBadgeProps) {
	const [hovered, setHovered] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const { mutate: deleteRelationship, isPending: isDeleting } =
		useDeleteRelationship();

	const other =
		relationship.from?.id === perspective.id
			? relationship.to
			: relationship.from;
	if (!other) return null;

	return (
		<>
			<div
				className={cn(
					"flex items-center gap-3 p-2.5 rounded-lg transition-all duration-150 cursor-pointer",
					className,
				)}
				style={{ background: "#1d1a16", border: "1px solid #2a2318" }}
				onClick={onClick}
				onMouseEnter={(e) => {
					setHovered(true);
					(e.currentTarget as HTMLElement).style.borderColor =
						"#3d3328";
				}}
				onMouseLeave={(e) => {
					setHovered(false);
					(e.currentTarget as HTMLElement).style.borderColor =
						"#2a2318";
				}}
			>
				<Avatar
					src={other.avatar ?? null}
					name={other.name}
					size="sm"
				/>
				<div className="flex flex-col flex-1 min-w-0">
					<span
						className="text-sm font-medium truncate"
						style={{ color: "#f5ede0" }}
					>
						{other.name}
					</span>
					<div className="flex items-center gap-1.5">
						<span className="text-xs" style={{ color: "#7d6b56" }}>
							{relationship.type}
						</span>
						<span style={{ color: "#2a2318" }}>·</span>
						<span
							className="text-xs font-medium"
							style={{
								color: getIntensityColor(relationship.strength),
							}}
						>
							{getIntensityLabel(relationship.strength)}
						</span>
					</div>
				</div>
				<div
					className={cn(
						"flex items-center gap-0.5 transition-opacity duration-150",
						hovered ? "opacity-100" : "opacity-0",
					)}
				>
					<button
						onClick={(e) => {
							e.stopPropagation();
							setEditOpen(true);
						}}
						className="p-1.5 rounded transition-colors"
						style={{ color: "#7d6b56" }}
						onMouseEnter={(e) =>
							((e.currentTarget as HTMLElement).style.color =
								"#f5ede0")
						}
						onMouseLeave={(e) =>
							((e.currentTarget as HTMLElement).style.color =
								"#7d6b56")
						}
					>
						<Pencil className="h-3.5 w-3.5" />
					</button>
					<button
						onClick={(e) => {
							e.stopPropagation();
							setConfirmDelete(true);
						}}
						className="p-1.5 rounded transition-colors"
						style={{ color: "#7d6b56" }}
						onMouseEnter={(e) =>
							((e.currentTarget as HTMLElement).style.color =
								"#f87171")
						}
						onMouseLeave={(e) =>
							((e.currentTarget as HTMLElement).style.color =
								"#7d6b56")
						}
					>
						<Trash2 className="h-3.5 w-3.5" />
					</button>
				</div>
			</div>

			<Modal
				open={editOpen}
				onClose={() => setEditOpen(false)}
				title="Edit Relationship"
			>
				<EditRelationshipForm
					relationship={relationship}
					profileId={perspective.id}
					onSuccess={() => setEditOpen(false)}
					onCancel={() => setEditOpen(false)}
				/>
			</Modal>

			<ConfirmDialog
				open={confirmDelete}
				onClose={() => setConfirmDelete(false)}
				onConfirm={() => {
					setConfirmDelete(false);
					deleteRelationship({
						profileId: perspective.id,
						relationshipId: relationship.id,
					});
				}}
				title={`Remove relationship with ${other.name}?`}
				description="This relationship will be permanently deleted."
				confirmLabel="Delete"
				isLoading={isDeleting}
				variant="danger"
			/>
		</>
	);
}
