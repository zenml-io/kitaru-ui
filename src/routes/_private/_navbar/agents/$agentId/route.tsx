import { agentQueries } from "@zenml/shared-kitaru/modules/agents";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/agents/$agentId")({
	component: Outlet,
	loader: async ({ context, params }) => {
		const [agent] = await Promise.all([
			context.queryClient.ensureQueryData(
				agentQueries.detail(context, params.agentId)
			),
			context.queryClient.ensureQueryData(
				agentQueries.versions(context, params.agentId)
			),
		]);
		return { crumb: { label: agent.name, disabled: false, mono: true } };
	},
});
