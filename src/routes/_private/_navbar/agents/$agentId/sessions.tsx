import { AgentSessionsTabContainer } from "@zenml/shared-kitaru/modules/agents";
import {
	SessionsListRouteProvider,
	SessionsLoading,
	sessionQueries,
	sessionSearchToFilters,
} from "@zenml/shared-kitaru/modules/sessions";
import {
	DEFAULT_SESSIONS_SEARCH_PARAMS,
	fromSessionsSearch,
	toSessionsSearch,
	validateSessionsSearch,
} from "@/modules/sessions/business-logic/sessions-search-schema";
import { AgentTabFrame } from "./-agent-tab";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/sessions"
)({
	validateSearch: validateSessionsSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_SESSIONS_SEARCH_PARAMS)],
	},
	loaderDeps: ({ search }) => search,
	loader: async ({ context, params, deps }) => {
		await context.queryClient.ensureQueryData(
			sessionQueries.listWithEvaluations(
				context,
				sessionSearchToFilters(toSessionsSearch(deps), {
					agentId: params.agentId,
				})
			)
		);
	},
	component: AgentSessionsRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Sessions") }] }),
	pendingComponent: SessionsLoading,
});

function AgentSessionsRoute() {
	const { agentId } = Route.useParams();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<AgentTabFrame tab="sessions">
			<SessionsListRouteProvider
				state={toSessionsSearch(search)}
				navigation={{
					updateSearch: (next) =>
						navigate({
							search: (prev) =>
								fromSessionsSearch({ ...toSessionsSearch(prev), ...next }),
							replace: true,
						}),
				}}
			>
				<AgentSessionsTabContainer agentId={agentId} />
			</SessionsListRouteProvider>
		</AgentTabFrame>
	);
}
