"use client";

import { useState } from "react";
import { Trash2, Pencil, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { smartDate } from "@/lib/date";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DatePicker } from "@/components/ui/DatePicker";
import { useDeleteEvent, useUpdateEvent } from "@/hooks/useEvents";
import type { Event } from "@/types";

function toDatetimeLocal(iso: string): string {
	const d = new Date(iso);
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EditRow({
	event,
	profileId,
	onDone,
}: {
	event: Event;
	profileId: string;
	onDone: () => void;
}) {
	const { mutate: updateEvent, isPending } = useUpdateEvent();
	const [title, setTitle] = useState(event.title);
	const [note, setNote] = useState(event.note ?? "");
	const [dt, setDt] = useState(toDatetimeLocal(event.occurredAt));

	function save() {
		if (!title.trim()) return;
		updateEvent(
			{
				profileId,
				eventId: event.id,
				title: title.trim(),
				note: note || null,
				occurredAt: new Date(dt).toISOString(),
			},
			{ onSuccess: onDone },
		);
	}

	return (
		<div className="flex flex-col gap-2 py-1">
			<input
				autoFocus
				value={title}
				onChange={(e) => setTitle(e.target.value)}
				className="field-base text-sm"
				placeholder="Title"
			/>
			<DatePicker withTime value={dt} onChange={setDt} />
			<textarea
				value={note}
				onChange={(e) => setNote(e.target.value)}
				rows={2}
				placeholder="Note (optional)"
				className="field-base resize-none text-sm"
			/>
			<div className="flex gap-1.5 justify-end">
				<button
					type="button"
					onClick={onDone}
					className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors"
					style={{ color: "#7d6b56" }}
					onMouseEnter={(e) => {
						(e.currentTarget as HTMLElement).style.color =
							"#f5ede0";
						(e.currentTarget as HTMLElement).style.background =
							"#231f1a";
					}}
					onMouseLeave={(e) => {
						(e.currentTarget as HTMLElement).style.color =
							"#7d6b56";
						(e.currentTarget as HTMLElement).style.background =
							"transparent";
					}}
				>
					<X className="h-3.5 w-3.5" />
				</button>
				<button
					type="button"
					onClick={save}
					disabled={isPending || !title.trim()}
					className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors disabled:opacity-40"
					style={{ color: "#4ade80" }}
					onMouseEnter={(e) => {
						(e.currentTarget as HTMLElement).style.background =
							"#231f1a";
					}}
					onMouseLeave={(e) => {
						(e.currentTarget as HTMLElement).style.background =
							"transparent";
					}}
				>
					<Check className="h-3.5 w-3.5" />
				</button>
			</div>
		</div>
	);
}

function TimelineItem({
	event,
	profileId,
	isLast,
}: {
	event: Event;
	profileId: string;
	isLast: boolean;
}) {
	const { mutate: deleteEvent, isPending } = useDeleteEvent();
	const [hovered, setHovered] = useState(false);
	const [editing, setEditing] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState(false);

	return (
		<>
			<div
				className="flex gap-3 group"
				onMouseEnter={() => setHovered(true)}
				onMouseLeave={() => setHovered(false)}
			>
				{/* Timeline spine */}
				<div className="flex flex-col items-center shrink-0">
					<div
						className="h-2 w-2 rounded-full mt-1.5 shrink-0 transition-all duration-200"
						style={{
							background: hovered ? "#e8a440" : "#3d3328",
							boxShadow: hovered
								? "0 0 8px rgba(232,164,64,0.4)"
								: "none",
						}}
					/>
					{!isLast && (
						<div
							className="w-px flex-1 mt-1"
							style={{ background: "#2a2318" }}
						/>
					)}
				</div>

				<div
					className={cn(
						"flex flex-col gap-0.5 flex-1 min-w-0",
						!isLast && "pb-5",
					)}
				>
					{editing ? (
						<EditRow
							event={event}
							profileId={profileId}
							onDone={() => setEditing(false)}
						/>
					) : (
						<>
							<div className="flex items-start justify-between gap-2">
								<span
									className="text-sm font-medium leading-snug"
									style={{ color: "#f5ede0" }}
								>
									{event.title}
								</span>
								<div
									className={cn(
										"flex items-center gap-1 shrink-0 transition-opacity duration-150",
										hovered ? "opacity-100" : "opacity-0",
									)}
								>
									<button
										onClick={() => setEditing(true)}
										className="h-6 w-6 flex items-center justify-center rounded-md transition-colors"
										style={{ color: "#7d6b56" }}
										onMouseEnter={(e) => {
											(
												e.currentTarget as HTMLElement
											).style.color = "#f5ede0";
											(
												e.currentTarget as HTMLElement
											).style.background = "#231f1a";
										}}
										onMouseLeave={(e) => {
											(
												e.currentTarget as HTMLElement
											).style.color = "#7d6b56";
											(
												e.currentTarget as HTMLElement
											).style.background = "transparent";
										}}
									>
										<Pencil className="h-3 w-3" />
									</button>
									<button
										onClick={() => setConfirmDelete(true)}
										className="h-6 w-6 flex items-center justify-center rounded-md transition-colors"
										style={{ color: "#7d6b56" }}
										onMouseEnter={(e) => {
											(
												e.currentTarget as HTMLElement
											).style.color = "#f87171";
											(
												e.currentTarget as HTMLElement
											).style.background = "#231f1a";
										}}
										onMouseLeave={(e) => {
											(
												e.currentTarget as HTMLElement
											).style.color = "#7d6b56";
											(
												e.currentTarget as HTMLElement
											).style.background = "transparent";
										}}
									>
										<Trash2 className="h-3 w-3" />
									</button>
								</div>
							</div>
							<span
								className="text-[11px] tabular-nums"
								style={{
									color: "#4f4035",
									fontFamily: "var(--font-mono)",
								}}
							>
								{smartDate(event.occurredAt)}
							</span>
							{event.note && (
								<p
									className="text-xs mt-1 leading-relaxed"
									style={{ color: "#7d6b56" }}
								>
									{event.note}
								</p>
							)}
						</>
					)}
				</div>
			</div>

			<ConfirmDialog
				open={confirmDelete}
				onClose={() => setConfirmDelete(false)}
				onConfirm={() => {
					setConfirmDelete(false);
					deleteEvent({ profileId, eventId: event.id });
				}}
				title="Delete this interaction?"
				description="This log entry will be permanently removed."
				confirmLabel="Delete"
				isLoading={isPending}
				variant="danger"
			/>
		</>
	);
}

export function Timeline({
	events,
	profileId,
}: {
	events: Event[];
	profileId: string;
}) {
	const sorted = [...events].sort(
		(a, b) =>
			new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
	);
	return (
		<div className="flex flex-col">
			{sorted.map((event, i) => (
				<TimelineItem
					key={event.id}
					event={event}
					profileId={profileId}
					isLast={i === sorted.length - 1}
				/>
			))}
		</div>
	);
}
