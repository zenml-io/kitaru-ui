import { Button } from "@zenml/hashi/primitives/button";
import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { ExperimentDetailLoading } from "@zenml/shared-kitaru/modules/experiments";
import { agentQueries } from "@zenml/shared-kitaru/modules/agents";
import { experimentQueries } from "@zenml/shared-kitaru/modules/experiments";
import { agentTabCrumbs } from "@/shared/router/agent-crumbs";
import { createFileRoute, Outlet, Link } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/experiments/$experimentId"
)({
	component: Outlet,
	pendingComponent: ExperimentDetailLoading,
	notFoundComponent: () => (
		<DetailNotFound
			resource="experiment"
			back={
				<Button variant="outline" size="sm" render={<Link to="/agents" />}>
					Back to agents
				</Button>
			}
		/>
	),
	// The experiment names this segment, so the crumb belongs here rather than
	// on the pages under it.
	loader: async ({ context, params }) => {
		const experiment = await ensureQueryDataOr404(
			context.queryClient.ensureQueryData(
				experimentQueries.detail(context, params.experimentId)
			)
		);
		// The trail runs through the owning agent, which the URL does not carry.
		const agent = await context.queryClient.ensureQueryData(
			agentQueries.detail(context, experiment.agentId)
		);
		return {
			crumb: [
				...agentTabCrumbs(agent, "experiments"),
				{
					label: experiment.name,
					mono: true,
					// Spelled out rather than left to the fallback, which would carry
					// a page's own search params — the run pair on Compare — back to
					// an experiment that means nothing by them.
					link: {
						to: "/experiments/$experimentId",
						params: { experimentId: params.experimentId },
						search: {},
					},
				},
			],
		};
	},
});
