import {
	AgentsListPageContainer,
	AgentsListRouteProvider,
	AgentsLoading,
	DEFAULT_AGENTS_LIST_SEARCH,
	KitaruAgentsEmptyState,
	agentQueries,
	agentsListSearchToFilters,
	parseAgentsListSearch,
	type AgentsListSearch,
} from "@zenml/shared-kitaru/modules/agents";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import {
	createFileRoute,
	stripSearchParams,
	type SearchSchemaInput,
} from "@tanstack/react-router";
import { LinkToAgent } from "@/shared/router/sessions-route-adapter";
import { env } from "@/modules/root/domain/env";

function validateAgentsSearch(
	search: SearchSchemaInput & Partial<AgentsListSearch>
): AgentsListSearch {
	return parseAgentsListSearch(search);
}

export const Route = createFileRoute("/_private/_navbar/agents/")({
	component: AgentsListRoute,
	validateSearch: validateAgentsSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_AGENTS_LIST_SEARCH)],
	},
	head: () => ({
		meta: [{ title: buildPageTitles("Agents") }],
	}),
	pendingComponent: AgentsLoading,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		const [, currentAccount] = await Promise.all([
			// Built the way the screen builds its own first page, so the two hash
			// to one query key and the prefetch is not thrown away.
			context.queryClient.ensureQueryData(
				agentQueries.list(context, agentsListSearchToFilters(deps))
			),
			context.queryClient.ensureQueryData(userQueries.currentUser(context)),
		]);
		return currentAccount;
	},
});

function AgentsListRoute() {
	const currentAccount = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const loginUrl =
		env.VITE_API_BASE_URL || env.VITE_BACKEND_URL || window.location.origin;
	return (
		<AgentsListRouteProvider
			state={search}
			navigation={{
				updateSearch: (next) =>
					navigate({
						search: (prev) => ({ ...prev, ...next }),
						replace: true,
					}),
			}}
		>
			<AgentsListPageContainer
				LinkToAgent={LinkToAgent}
				server={{ name: loginUrl }}
				emptyState={
					currentAccount ? (
						<KitaruAgentsEmptyState
							loginUrl={loginUrl}
							initialFramework={currentAccount.metadata.framework}
							initialTraceProvider={currentAccount.metadata.trace_provider}
						/>
					) : undefined
				}
			/>
		</AgentsListRouteProvider>
	);
}
