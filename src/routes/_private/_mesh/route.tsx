import { MeshLayoutContainer } from "@/modules/root/feature/MeshLayoutContainer";
import { createFileRoute } from "@tanstack/react-router";

// Standalone pages that still need a signed-in account, drawn on the same
// backdrop as login rather than inside the navbar shell.
export const Route = createFileRoute("/_private/_mesh")({
	component: MeshLayoutContainer,
});
