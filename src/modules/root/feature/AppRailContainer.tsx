import { useLocation } from "@tanstack/react-router";
import { kitaruRailSection } from "@zenml/shared-kitaru/business-logic/kitaru-rail-section";
import type { ReactNode } from "react";
import { AppRail } from "../ui/AppRail";

/** The rail, lit for the page in view. `account` comes from the shell, so a navigation leaves it alone. */
export function AppRailContainer({ account }: { account: ReactNode }) {
	const segment = useLocation({
		select: (location) => location.pathname.split("/")[1],
	});

	return <AppRail active={kitaruRailSection(segment)} account={account} />;
}
