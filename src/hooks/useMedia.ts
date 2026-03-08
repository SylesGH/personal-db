import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ApiResult } from "@/types";

export type MediaItem = {
	id: string;
	profileId: string | null;
	filename: string;
	originalName: string;
	mimeType: string;
	size: number;
	url: string;
	caption: string | null;
	createdAt: string;
};

const mediaKeys = {
	all: ["media"] as const,
	profile: (id: string) => ["media", "profile", id] as const,
};

async function fetchMedia(profileId?: string): Promise<MediaItem[]> {
	const url = profileId ? `/api/media?profileId=${profileId}` : "/api/media";
	const res = await fetch(url);
	const json: ApiResult<MediaItem[]> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function uploadMedia(formData: FormData): Promise<MediaItem> {
	const res = await fetch("/api/media", { method: "POST", body: formData });
	const json: ApiResult<MediaItem> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function assignMedia({
	mediaId,
	profileId,
}: {
	mediaId: string;
	profileId: string | null;
}): Promise<MediaItem> {
	const res = await fetch(`/api/media/${mediaId}`, {
		method: "PATCH",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ profileId }),
	});
	const json: ApiResult<MediaItem> = await res.json();
	if (!json.ok) throw new Error(json.message);
	return json.data;
}

async function deleteMedia(mediaId: string): Promise<void> {
	const res = await fetch(`/api/media/${mediaId}`, { method: "DELETE" });
	const json: ApiResult<null> = await res.json();
	if (!json.ok) throw new Error(json.message);
}

export function useMedia(profileId?: string) {
	return useQuery({
		queryKey: profileId ? mediaKeys.profile(profileId) : mediaKeys.all,
		queryFn: () => fetchMedia(profileId),
	});
}

export function useUploadMedia() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: uploadMedia,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: mediaKeys.all });
			toast.success("Uploaded");
		},
		onError: (e: Error) => toast.error(e.message),
	});
}

export function useAssignMedia() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: assignMedia,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: mediaKeys.all });
			toast.success("Assigned");
		},
		onError: (e: Error) => toast.error(e.message),
	});
}

export function useDeleteMedia() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: deleteMedia,
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: mediaKeys.all });
			toast.success("Deleted");
		},
		onError: (e: Error) => toast.error(e.message),
	});
}
