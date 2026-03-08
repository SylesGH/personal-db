"use client";

import {
	createContext,
	useContext,
	useState,
	useCallback,
	useMemo,
	type ReactNode,
} from "react";
import { useProfiles } from "@/hooks/useProfile";
import Fuse from "fuse.js";
import type {
	DecayLevel,
	ProfileWithDetails,
	SortField,
	SortOrder,
} from "@/types";
import { diffInDays, now } from "@/lib/date";

export type ProfileFilters = {
	search: string;
	decayLevel: DecayLevel | null;
	sortField: SortField;
	sortOrder: SortOrder;
};

export type EmptyReason =
	| "no_profiles"
	| "no_search_results"
	| "no_filter_results"
	| null;

const defaultFilters: ProfileFilters = {
	search: "",
	decayLevel: null,
	sortField: "name",
	sortOrder: "asc",
};

function getDecayLevel(events: ProfileWithDetails["events"]): DecayLevel {
	const last = events.at(-1)?.occurredAt ?? null;
	if (!last) return "lost";
	const days = diffInDays(now(), last);
	if (days <= 7) return "fresh";
	if (days <= 30) return "recent";
	if (days <= 90) return "fading";
	if (days <= 180) return "cold";
	return "lost";
}

function sortProfiles(
	profiles: ProfileWithDetails[],
	field: SortField,
	order: SortOrder,
): ProfileWithDetails[] {
	return [...profiles].sort((a, b) => {
		const aVal = ((a as Record<string, unknown>)[field] ?? "")
			.toString()
			.toLowerCase();
		const bVal = ((b as Record<string, unknown>)[field] ?? "")
			.toString()
			.toLowerCase();
		if (aVal < bVal) return order === "asc" ? -1 : 1;
		if (aVal > bVal) return order === "asc" ? 1 : -1;
		return 0;
	});
}

type SearchContextValue = {
	results: ProfileWithDetails[];
	filters: ProfileFilters;
	isLoading: boolean;
	totalCount: number;
	resultCount: number;
	emptyReason: EmptyReason;
	setSearch: (v: string) => void;
	setDecayFilter: (v: DecayLevel | null) => void;
	setSort: (field: SortField, order: SortOrder) => void;
	resetFilters: () => void;
};

const SearchContext = createContext<SearchContextValue | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
	const { data: profiles = [], isLoading } = useProfiles();
	const [filters, setFilters] = useState<ProfileFilters>(defaultFilters);

	const fuse = useMemo(
		() =>
			new Fuse(profiles, {
				keys: ["name", "attributes.label", "attributes.value"],
				threshold: 0.35,
				minMatchCharLength: 1,
				includeScore: true,
			}),
		[profiles],
	);

	const results = useMemo(() => {
		const query = filters.search.trim();
		let filtered = query
			? fuse.search(query).map((r) => r.item)
			: [...profiles];

		if (filters.decayLevel) {
			filtered = filtered.filter(
				(p) => getDecayLevel(p.events) === filters.decayLevel,
			);
		}

		return sortProfiles(
			filtered as ProfileWithDetails[],
			filters.sortField,
			filters.sortOrder,
		);
	}, [fuse, filters, profiles]);

	const emptyReason = useMemo((): EmptyReason => {
		if (results.length > 0) return null;
		if (profiles.length === 0) return "no_profiles";
		if (filters.search.trim()) return "no_search_results";
		if (filters.decayLevel) return "no_filter_results";
		return null;
	}, [results.length, profiles.length, filters]);

	const setSearch = useCallback(
		(search: string) => setFilters((p) => ({ ...p, search })),
		[],
	);
	const setDecayFilter = useCallback(
		(decayLevel: DecayLevel | null) =>
			setFilters((p) => ({ ...p, decayLevel })),
		[],
	);
	const setSort = useCallback(
		(sortField: SortField, sortOrder: SortOrder) =>
			setFilters((p) => ({ ...p, sortField, sortOrder })),
		[],
	);
	const resetFilters = useCallback(() => setFilters(defaultFilters), []);

	return (
		<SearchContext.Provider
			value={{
				results,
				filters,
				isLoading,
				totalCount: profiles.length,
				resultCount: results.length,
				emptyReason,
				setSearch,
				setDecayFilter,
				setSort,
				resetFilters,
			}}
		>
			{children}
		</SearchContext.Provider>
	);
}

export function useSearchContext() {
	const ctx = useContext(SearchContext);
	if (!ctx)
		throw new Error("useSearchContext must be used inside SearchProvider");
	return ctx;
}
