import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { profileKeys } from "@/hooks/useProfile";
import type { ApiResult, Relationship } from "@/types";
import type { CreateRelationshipInput } from "@/validations/profile";

async function createRelationship(
	input: CreateRelationshipInput,
): Promise<Relationship> {
	const res = await fetch(`/api/profiles/${input.fromId}/relationships`, {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	const json: ApiResult<Relationship> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function updateRelationship({
	id,
	profileId,
	...input
}: {
	id: string;
	profileId: string;
	type?: string;
	strength?: number;
	note?: string;
}): Promise<Relationship> {
	const res = await fetch(`/api/profiles/${profileId}/relationships/${id}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	const json: ApiResult<Relationship> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function deleteRelationship({
	profileId,
	relationshipId,
}: {
	profileId: string;
	relationshipId: string;
}): Promise<void> {
	const res = await fetch(
		`/api/profiles/${profileId}/relationships/${relationshipId}`,
		{
			method: "DELETE",
			credentials: "include",
		},
	);
	const json: ApiResult<null> = await res.json();
	if (!json.ok) throw new Error(json.message);
}

export function useCreateRelationship() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: createRelationship,
		onSuccess: (_, input) => {
			queryClient.invalidateQueries({
				queryKey: profileKeys.detail(input.fromId),
			});
			queryClient.invalidateQueries({
				queryKey: profileKeys.detail(input.toId),
			});
			queryClient.invalidateQueries({ queryKey: profileKeys.lists() });
			toast.success("Relationship added");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useUpdateRelationship() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateRelationship,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: profileKeys.all });
			toast.success("Relationship updated");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useDeleteRelationship() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: deleteRelationship,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: profileKeys.all });
			toast.success("Relationship removed");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}
