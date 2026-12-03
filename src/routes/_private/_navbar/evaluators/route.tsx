import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/evaluators")({
	component: Outlet,
	loader: () => {
		return {
			crumb: {
				label: "Evaluators",
				disabled: false,
			},
		};
	},
});
