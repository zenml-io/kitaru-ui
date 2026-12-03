import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/workers")({
	component: Outlet,
	loader: () => {
		return {
			crumb: {
				label: "Workers",
				disabled: false,
			},
		};
	},
});
