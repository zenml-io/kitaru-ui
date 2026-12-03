import { z } from "zod";
import type { ApiKeyListFilters } from "../domain/fetch-api-key-list";
import type { ApiKeysListSearch } from "../domain/api-keys-list-search";

/**
 * An unfiltered list. `name` is present and undefined on purpose: clearing the
 * search spreads this over the current one, and a missing key clears nothing.
 */
export const DEFAULT_API_KEYS_LIST_SEARCH: ApiKeysListSearch = {
	name: undefined,
};

/**
 * The URL search, read leniently: the router parses `?name=123` as a number,
 * which still means the name "123", and an empty name is no filter.
 */
const apiKeysListSearchSchema = z.object({
	name: z
		.union([z.string(), z.number()])
		.transform((name) => String(name) || undefined)
		.optional()
		.catch(undefined),
});

export function parseApiKeysListSearch(search: {
	name?: unknown;
}): ApiKeysListSearch {
	return apiKeysListSearchSchema.parse(search);
}

/**
 * The one place the search becomes request filters, so the route's prefetch
 * and the screen's own query share one cache entry.
 */
export function apiKeysListSearchToFilters(
	search: ApiKeysListSearch
): ApiKeyListFilters {
	return { name: search.name };
}
