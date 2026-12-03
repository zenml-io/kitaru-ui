import { queryOptions, type UseQueryOptions } from "@tanstack/react-query";
import type { KitaruApiRuntime } from "@zenml/shared-kitaru/api";

import {
	fetchApiKeyList,
	type ApiKeyListFilters,
} from "../domain/fetch-api-key-list";

export type ApiKeyListQueryConfig = Omit<
	UseQueryOptions<Awaited<ReturnType<typeof fetchApiKeyList>>>,
	"queryKey" | "queryFn"
>;

export const apiKeyQueryKeys = {
	all: (scopeKey: string) => [scopeKey, "api-keys"] as const,
	list: (scopeKey: string, filters: ApiKeyListFilters) =>
		[...apiKeyQueryKeys.all(scopeKey), "list", filters] as const,
};

export const apiKeyQueries = {
	list: (
		filters: ApiKeyListFilters,
		{ kitaruApiClient, scopeKey }: KitaruApiRuntime,
		config: ApiKeyListQueryConfig = {}
	) =>
		queryOptions({
			queryKey: apiKeyQueryKeys.list(scopeKey, filters),
			queryFn: () => fetchApiKeyList(filters, { kitaruApiClient }),
			...config,
		}),
};
