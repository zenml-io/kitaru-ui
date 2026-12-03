import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/experiments/")({
	// Experiments are reached from the agent whose runs use them; there is no
	// workspace-wide list to land on.
	beforeLoad: () => {
		throw redirect({ to: "/agents" });
	},
});
