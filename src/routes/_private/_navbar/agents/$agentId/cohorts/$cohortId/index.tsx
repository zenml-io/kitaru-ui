import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/cohorts/$cohortId/"
)({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/agents/$agentId/cohorts/$cohortId/$tab",
			params: { ...params, tab: "sessions" },
		});
	},
});
