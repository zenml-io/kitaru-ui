import {
	AgentCohortsTabContainer,
	CohortsLoading,
	NewCohortTabActionContainer,
	cohortQueries,
} from "@zenml/shared-kitaru/modules/cohorts";
import { AgentTabFrame } from "../-agent-tab";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/cohorts/"
)({
	loader: async ({ context, params }) => {
		await context.queryClient.ensureQueryData(
			cohortQueries.list(context, { agentId: params.agentId })
		);
	},
	component: AgentCohortsRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Cohorts") }] }),
	pendingComponent: CohortsLoading,
});

function AgentCohortsRoute() {
	const { agentId } = Route.useParams();

	return (
		<AgentTabFrame
			tab="cohorts"
			actions={<NewCohortTabActionContainer agentId={agentId} />}
		>
			<AgentCohortsTabContainer agentId={agentId} />
		</AgentTabFrame>
	);
}
