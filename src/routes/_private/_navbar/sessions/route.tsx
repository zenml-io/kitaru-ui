import { createFileRoute, Outlet } from "@tanstack/react-router";

// No crumb: a session's trail runs through the agent that owns it, which only
// the leaf routes can resolve.
export const Route = createFileRoute("/_private/_navbar/sessions")({
	component: Outlet,
});
