import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/agents/$agentId/")({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/agents/$agentId/sessions",
			params: { agentId: params.agentId },
		});
	},
});
