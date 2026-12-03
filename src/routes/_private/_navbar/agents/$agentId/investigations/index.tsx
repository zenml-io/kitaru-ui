import {
	AgentInvestigationsTabContainer,
	INVESTIGATIONS_PAGE_SIZE,
	InvestigationsListRouteProvider,
	InvestigationsLoading,
	investigationQueries,
	type InvestigationsListSearch,
} from "@zenml/shared-kitaru/modules/investigations";
import { AgentTabFrame } from "../-agent-tab";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
	search: z.string().optional(),
});

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/investigations/"
)({
	validateSearch: schema,
	loader: async ({ context, params }) => {
		await context.queryClient.ensureQueryData(
			investigationQueries.list(context, {
				agentId: params.agentId,
				size: INVESTIGATIONS_PAGE_SIZE,
			})
		);
	},
	component: AgentInvestigationsRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Investigations") }] }),
	pendingComponent: InvestigationsLoading,
});

function AgentInvestigationsRoute() {
	const { agentId } = Route.useParams();
	const state = Route.useSearch();
	const navigate = Route.useNavigate();
	function updateSearch(next: Partial<InvestigationsListSearch>) {
		void navigate({
			search: (previous) => ({ ...previous, ...next }),
			replace: true,
		});
	}

	return (
		<AgentTabFrame tab="investigations">
			<InvestigationsListRouteProvider
				state={state}
				navigation={{ updateSearch }}
			>
				<AgentInvestigationsTabContainer agentId={agentId} />
			</InvestigationsListRouteProvider>
		</AgentTabFrame>
	);
}
