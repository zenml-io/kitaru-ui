import { createFileRoute, Outlet } from "@tanstack/react-router";

// No crumb: an experiment's trail runs through the agent that owns it, which
// only the leaf routes can resolve.
export const Route = createFileRoute("/_private/_navbar/experiments")({
	component: Outlet,
});
