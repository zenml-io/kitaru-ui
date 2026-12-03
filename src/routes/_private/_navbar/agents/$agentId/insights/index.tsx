import {
	InsightReportsTabContainer,
	InsightsListRouteProvider,
	insightQueries,
	hasActiveInsightReportFilters,
	insightReportsSearchToFilters,
} from "@zenml/shared-kitaru/modules/insights";
import {
	DEFAULT_INSIGHTS_SEARCH_PARAMS,
	fromInsightReportsSearch,
	toInsightReportsSearch,
	validateInsightsSearch,
} from "@/modules/insights/business-logic/insights-search-schema";
import { AgentTabFrame } from "../-agent-tab";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { PageSpinner } from "@zenml/shared-kitaru/ui/spinner";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/insights/"
)({
	validateSearch: validateInsightsSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_INSIGHTS_SEARCH_PARAMS)],
	},
	loaderDeps: ({ search }) => toInsightReportsSearch(search),
	loader: async ({ context, params, deps }) => {
		// Built the way the grid builds its own request, so the two share one
		// query key and the prefetch is not thrown away.
		const list = insightQueries.list(
			context,
			insightReportsSearchToFilters(deps, {
				agentId: params.agentId,
			})
		);
		// A filter change is a new match: awaiting it would swap the whole tab,
		// open filter included, for the pending page. Filtered reads load in
		// the grid's own boundary instead.
		if (hasActiveInsightReportFilters(deps)) {
			void context.queryClient.prefetchQuery(list);
			return;
		}
		await context.queryClient.ensureQueryData(list);
	},
	component: AgentInsightsRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Insights") }] }),
	pendingComponent: PageSpinner,
});

function AgentInsightsRoute() {
	const { agentId } = Route.useParams();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<AgentTabFrame tab="insights">
			<InsightsListRouteProvider
				state={toInsightReportsSearch(search)}
				navigation={{
					updateSearch: (next) =>
						navigate({
							search: (prev) => ({
								...prev,
								...fromInsightReportsSearch({
									...toInsightReportsSearch(prev),
									...next,
								}),
							}),
							replace: true,
						}),
				}}
			>
				{/* OSS always targets the latest server, so the legacy tab never applies. */}
				<InsightReportsTabContainer agentId={agentId} />
			</InsightsListRouteProvider>
		</AgentTabFrame>
	);
}
