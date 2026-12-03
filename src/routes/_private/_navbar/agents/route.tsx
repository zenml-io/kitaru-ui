import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/agents")({
	component: Outlet,
	loader: () => {
		return {
			crumb: {
				label: "Agents",
				disabled: false,
			},
		};
	},
});
