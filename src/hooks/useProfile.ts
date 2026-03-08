import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ApiResult, ProfileWithDetails } from "@/types";
import type {
	CreateProfileInput,
	UpdateProfileInput,
} from "@/validations/profile";

export const profileKeys = {
	all: ["profiles"] as const,
	lists: () => [...profileKeys.all, "list"] as const,
	detail: (id: string) => [...profileKeys.all, "detail", id] as const,
};

async function fetchProfiles(): Promise<ProfileWithDetails[]> {
	const res = await fetch("/api/profiles");
	const json: ApiResult<ProfileWithDetails[]> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function fetchProfile(id: string): Promise<ProfileWithDetails> {
	const res = await fetch(`/api/profiles/${id}`);
	const json: ApiResult<ProfileWithDetails> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function createProfile(
	input: CreateProfileInput,
): Promise<ProfileWithDetails> {
	const res = await fetch("/api/profiles", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	const json: ApiResult<ProfileWithDetails> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function updateProfile({
	id,
	...input
}: UpdateProfileInput): Promise<ProfileWithDetails> {
	const res = await fetch(`/api/profiles/${id}`, {
		method: "PATCH",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	const json: ApiResult<ProfileWithDetails> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function deleteProfile(id: string): Promise<void> {
	const res = await fetch(`/api/profiles/${id}`, {
		method: "DELETE",
		credentials: "include",
	});
	const json: ApiResult<null> = await res.json();
	if (!json.ok) throw new Error(json.message);
}

async function takeSnapshot(profileId: string): Promise<void> {
	await fetch(`/api/profiles/${profileId}/snapshots`, {
		method: "POST",
		credentials: "include",
	});
}

function countChanges(
	prev: ProfileWithDetails,
	next: UpdateProfileInput,
): number {
	let changes = 0;
	if (next.name && next.name !== prev.name) changes++;
	if (next.avatar !== undefined && next.avatar !== prev.avatar) changes++;
	if (next.attributes) {
		const prevMap = Object.fromEntries(
			prev.attributes.map((a) => [a.label, a.value]),
		);
		for (const attr of next.attributes) {
			if (prevMap[attr.label] !== attr.value) changes++;
		}
		if (next.attributes.length !== prev.attributes.length) {
			changes += Math.abs(
				next.attributes.length - prev.attributes.length,
			);
		}
	}
	return changes;
}

export function useProfiles() {
	return useQuery({
		queryKey: profileKeys.lists(),
		queryFn: fetchProfiles,
		staleTime: 2 * 60 * 1000,
	});
}

export function useProfile(id: string) {
	return useQuery({
		queryKey: profileKeys.detail(id),
		queryFn: () => fetchProfile(id),
		enabled: !!id,
		staleTime: 5 * 60 * 1000,
	});
}

export function useCreateProfile() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: createProfile,
		onSuccess: (profile) => {
			queryClient.invalidateQueries({ queryKey: profileKeys.lists() });
			queryClient.setQueryData(profileKeys.detail(profile.id), profile);
			toast.success(`${profile.name} added`);
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useUpdateProfile() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (input: UpdateProfileInput) => {
			const prev = queryClient.getQueryData<ProfileWithDetails>(
				profileKeys.detail(input.id),
			);
			const changes = prev ? countChanges(prev, input) : 0;
			if (prev && changes >= 3) {
				await takeSnapshot(input.id);
			}
			return updateProfile(input);
		},
		onSuccess: (profile) => {
			queryClient.invalidateQueries({ queryKey: profileKeys.lists() });
			queryClient.setQueryData(profileKeys.detail(profile.id), profile);
			queryClient.invalidateQueries({
				queryKey: ["snapshots", profile.id],
			});
			toast.success("Profile updated");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useDeleteProfile() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: deleteProfile,
		onSuccess: (_, id) => {
			queryClient.removeQueries({ queryKey: profileKeys.detail(id) });
			queryClient.invalidateQueries({ queryKey: profileKeys.lists() });
			toast.success("Profile deleted");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}
