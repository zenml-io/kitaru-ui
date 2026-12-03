import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/sessions/")({
	// Sessions are browsed through the agent that owns them; there is no
	// workspace-wide list to land on.
	beforeLoad: () => {
		throw redirect({ to: "/agents" });
	},
});
