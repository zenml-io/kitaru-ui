import { agentTabCrumb } from "../../-agent-tab-crumb";
import { InsightNotFound } from "./-insight-not-found";
import { insightQueries } from "@zenml/shared-kitaru/modules/insights";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/insights/$insightId"
)({
	component: Outlet,
	notFoundComponent: InsightNotFound,
	loader: async ({ context, params }) => {
		const insight = await ensureQueryDataOr404(
			context.queryClient.ensureQueryData(
				insightQueries.detail(context, params.insightId)
			)
		);
		return {
			crumb: [
				agentTabCrumb(params.agentId, "insights"),
				{ label: insight.title },
			],
		};
	},
});
