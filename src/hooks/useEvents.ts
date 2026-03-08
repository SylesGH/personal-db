import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { profileKeys } from "@/hooks/useProfile";
import type { ApiResult, Event } from "@/types";
import type { CreateEventInput } from "@/validations/profile";

async function createEvent(input: CreateEventInput): Promise<Event> {
	const res = await fetch(`/api/profiles/${input.profileId}/events`, {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	const json: ApiResult<Event> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function updateEvent({
	profileId,
	eventId,
	...body
}: {
	profileId: string;
	eventId: string;
	title?: string;
	note?: string | null;
	occurredAt?: string;
}): Promise<Event> {
	const res = await fetch(`/api/profiles/${profileId}/events/${eventId}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
	const json: ApiResult<Event> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function deleteEvent({
	profileId,
	eventId,
}: {
	profileId: string;
	eventId: string;
}): Promise<void> {
	const res = await fetch(`/api/profiles/${profileId}/events/${eventId}`, {
		method: "DELETE",
		credentials: "include",
	});
	const json: ApiResult<null> = await res.json();
	if (!json.ok) throw new Error(json.message);
}

export function useCreateEvent() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: createEvent,
		onSuccess: (_, input) => {
			qc.invalidateQueries({
				queryKey: profileKeys.detail(input.profileId),
			});
			toast.success("Interaction logged");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useUpdateEvent() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: updateEvent,
		onSuccess: (_, { profileId }) => {
			qc.invalidateQueries({ queryKey: profileKeys.detail(profileId) });
			toast.success("Interaction updated");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useDeleteEvent() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: deleteEvent,
		onSuccess: (_, { profileId }) => {
			qc.invalidateQueries({ queryKey: profileKeys.detail(profileId) });
			toast.success("Event deleted");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}
