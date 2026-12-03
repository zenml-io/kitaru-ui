import { agentTabCrumb } from "../../-agent-tab-crumb";
import { InvestigationNotFound } from "./-investigation-not-found";
import { investigationQueries } from "@zenml/shared-kitaru/modules/investigations";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/investigations/$investigationId"
)({
	component: Outlet,
	notFoundComponent: InvestigationNotFound,
	loader: async ({ context, params }) => {
		// The walk is prefetched here rather than per screen: all three of them
		// need it, and the landing's session count is the first thing drawn.
		const [investigation] = await Promise.all([
			ensureQueryDataOr404(
				context.queryClient.ensureQueryData(
					investigationQueries.detail(context, params.investigationId)
				)
			),
			// A missing investigation has no walk either; whichever 404 lands
			// first is the same not-found.
			ensureQueryDataOr404(
				context.queryClient.ensureQueryData(
					investigationQueries.sessions(context, params.investigationId)
				)
			),
		]);
		return {
			crumb: [
				agentTabCrumb(params.agentId, "investigations"),
				// The landing's title; on Review and Summary a rung back to it,
				// with their own leaf after it.
				{
					label: investigation.name,
					mono: true,
					link: {
						to: "/agents/$agentId/investigations/$investigationId",
						params: {
							agentId: params.agentId,
							investigationId: params.investigationId,
						},
					},
				},
			],
		};
	},
});
