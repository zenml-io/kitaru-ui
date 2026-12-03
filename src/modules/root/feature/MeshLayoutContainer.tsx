import { Outlet } from "@tanstack/react-router";
import { useMotionPreference } from "@zenml/hashi/hooks/use-motion-preference";
import { useTheme } from "next-themes";
import { MeshLayoutFrame } from "../ui/MeshLayoutFrame";

export function MeshLayoutContainer() {
	// The shader draws to a canvas and cannot read the dark class, so it is
	// handed the resolved theme explicitly.
	const { resolvedTheme } = useTheme();
	const { reduced } = useMotionPreference();
	return (
		<MeshLayoutFrame
			theme={resolvedTheme === "dark" ? "dark" : "light"}
			animate={!reduced}
		>
			<Outlet />
		</MeshLayoutFrame>
	);
}
