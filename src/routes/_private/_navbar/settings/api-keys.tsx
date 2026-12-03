import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { apiKeyQueries } from "@/modules/api-keys/business-logic/api-key-queries";
import {
	apiKeysListSearchToFilters,
	DEFAULT_API_KEYS_LIST_SEARCH,
	parseApiKeysListSearch,
} from "@/modules/api-keys/business-logic/api-key-search";
import { ApiKeysPageContainer } from "@/modules/api-keys/feature/ApiKeysPageContainer";
import { buildPageTitles } from "@/shared/utils/build-page-titles";

export const Route = createFileRoute("/_private/_navbar/settings/api-keys")({
	component: ApiKeysRoute,
	validateSearch: parseApiKeysListSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_API_KEYS_LIST_SEARCH)],
	},
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		// Built the way the screen builds its own first page, so the two hash to
		// one query key and the prefetch is not thrown away.
		await context.queryClient.ensureQueryData(
			apiKeyQueries.list(apiKeysListSearchToFilters(deps), context)
		);
		return {
			crumb: { label: "API keys", disabled: false },
		};
	},
	head: () => ({
		meta: [{ title: buildPageTitles("API keys") }],
	}),
});

function ApiKeysRoute() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<ApiKeysPageContainer
			search={search}
			updateSearch={(next) =>
				void navigate({
					search: (prev) => ({ ...prev, ...next }),
					replace: true,
				})
			}
		/>
	);
}
