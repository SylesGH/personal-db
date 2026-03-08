import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ApiResult } from "@/types";

export type Snapshot = {
	id: string;
	profileId: string;
	snapshotAt: string;
	data: Record<string, unknown>;
};

const snapshotKeys = {
	all: (profileId: string) => ["snapshots", profileId] as const,
};

async function fetchSnapshots(profileId: string): Promise<Snapshot[]> {
	const res = await fetch(`/api/profiles/${profileId}/snapshots`);
	const json: ApiResult<Snapshot[]> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function createSnapshot(profileId: string): Promise<Snapshot> {
	const res = await fetch(`/api/profiles/${profileId}/snapshots`, {
		method: "POST",
		credentials: "include",
	});
	const json: ApiResult<Snapshot> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function deleteSnapshot({
	profileId,
	snapshotId,
}: {
	profileId: string;
	snapshotId: string;
}): Promise<void> {
	const res = await fetch(
		`/api/profiles/${profileId}/snapshots/${snapshotId}`,
		{
			method: "DELETE",
			credentials: "include",
		},
	);
	const json: ApiResult<null> = await res.json();
	if (!json.ok) throw new Error(json.message);
}

export function useSnapshots(profileId: string) {
	return useQuery({
		queryKey: snapshotKeys.all(profileId),
		queryFn: () => fetchSnapshots(profileId),
		staleTime: 30 * 1000,
	});
}

export function useCreateSnapshot(profileId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => createSnapshot(profileId),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: snapshotKeys.all(profileId),
			});
			toast.success("Snapshot saved");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}

export function useDeleteSnapshot(profileId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (snapshotId: string) =>
			deleteSnapshot({ profileId, snapshotId }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: snapshotKeys.all(profileId),
			});
			toast.success("Snapshot deleted");
		},
		onError: (err: Error) => toast.error(err.message),
	});
}
