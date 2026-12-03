import { MeshLayoutContainer } from "@/modules/root/feature/MeshLayoutContainer";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/(public)/_mesh")({
	component: MeshLayoutContainer,
});
