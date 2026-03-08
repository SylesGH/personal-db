import Fuse, { IFuseOptions } from "fuse.js";
import type { Attribute, ProfileSummary } from "@/types";

export type SearchableProfile = ProfileSummary & {
	attributes: Attribute[];
};

const fuseOptions: IFuseOptions<SearchableProfile> = {
	threshold: 0.35,
	includeScore: true,
	includeMatches: true,
	minMatchCharLength: 2,
	keys: [
		{ name: "name", weight: 2 },
		{ name: "attributes.value", weight: 1 },
		{ name: "attributes.label", weight: 0.5 },
	],
};

export function createSearchIndex(
	profiles: SearchableProfile[],
): Fuse<SearchableProfile> {
	return new Fuse(profiles, fuseOptions);
}

export function searchProfiles(
	fuse: Fuse<SearchableProfile>,
	query: string,
	allProfiles: SearchableProfile[],
): SearchableProfile[] {
	if (!query.trim()) return allProfiles;
	return fuse.search(query).map((result) => result.item);
}

export function searchWithScores(fuse: Fuse<SearchableProfile>, query: string) {
	if (!query.trim()) return [];
	return fuse.search(query).map((result) => ({
		item: result.item,
		score: result.score ?? 1,
		matches: result.matches ?? [],
	}));
}
