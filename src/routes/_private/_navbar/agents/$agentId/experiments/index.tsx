import {
	AGENT_EXPERIMENTS_PAGE_SIZE,
	AgentExperimentsTabContainer,
	ExperimentsListRouteProvider,
	ExperimentsLoading,
	experimentQueries,
	experimentRunStatuses,
	type ExperimentsListSearch,
} from "@zenml/shared-kitaru/modules/experiments";
import { AgentTabFrame } from "../-agent-tab";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
const schema = z.object({
	search: z.string().optional(),
	evaluator: z.string().optional(),
	status: z.enum(["all", ...experimentRunStatuses]).optional(),
});
export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/experiments/"
)({
	validateSearch: schema,
	loader: async ({ context, params }) => {
		const experiments = await context.queryClient.ensureQueryData(
			experimentQueries.list(context, {
				agentId: params.agentId,
				size: AGENT_EXPERIMENTS_PAGE_SIZE,
			})
		);
		await context.queryClient.ensureQueryData(
			experimentQueries.runs(context, {
				experimentIds: experiments.items.map((experiment) => experiment.id),
				size: AGENT_EXPERIMENTS_PAGE_SIZE,
			})
		);
	},
	component: AgentExperimentsRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Experiments") }] }),
	pendingComponent: ExperimentsLoading,
});
function AgentExperimentsRoute() {
	const { agentId } = Route.useParams();
	const state = Route.useSearch();
	const navigate = Route.useNavigate();
	function updateSearch(next: Partial<ExperimentsListSearch>) {
		void navigate({
			search: (previous) => ({ ...previous, ...next }),
			replace: true,
		});
	}
	return (
		<AgentTabFrame tab="experiments">
			<ExperimentsListRouteProvider state={state} navigation={{ updateSearch }}>
				<AgentExperimentsTabContainer agentId={agentId} />
			</ExperimentsListRouteProvider>
		</AgentTabFrame>
	);
}
