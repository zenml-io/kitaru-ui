import { useSuspenseQuery } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import type { ApiKeyListFilters } from "../domain/fetch-api-key-list";
import { apiKeyQueries } from "./api-key-queries";

export function useApiKeys(filters: ApiKeyListFilters = {}) {
	const kitaruApiRuntime = useKitaruApiRuntime();
	const query = useSuspenseQuery(apiKeyQueries.list(filters, kitaruApiRuntime));

	return { ...query, apiKeysData: query.data };
}
