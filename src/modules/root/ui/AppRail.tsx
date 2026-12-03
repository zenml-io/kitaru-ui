import { Link } from "@tanstack/react-router";
import { BrandMarkTile } from "@zenml/hashi/components/BrandMarkTile";
import {
	Rail,
	RailGap,
	RailItem,
	RailOrg,
	RailSpacer,
} from "@zenml/hashi/components/Rail";
import type { KitaruRailSection } from "@zenml/shared-kitaru/business-logic/kitaru-rail-section";
import {
	KitaruRailSections,
	type KitaruListSection,
} from "@zenml/shared-kitaru/ui/KitaruRailSections";
import { Settings } from "lucide-react";
import type { ReactNode } from "react";

const listPaths = {
	agents: "/agents",
	evaluators: "/evaluators",
	workers: "/workers",
	jobs: "/jobs",
} as const satisfies Record<KitaruListSection, string>;

type AppRailProps = {
	active: KitaruRailSection | null;
	/** The account menu, drawn at the rail's foot. */
	account: ReactNode;
};

export function AppRail({ active, account }: AppRailProps) {
	return (
		<Rail className="h-full shrink-0">
			{/* OSS has one workspace and no org, so the brand heads the rail in the org tile's place. */}
			<RailOrg
				label="Kitaru"
				mark={
					<BrandMarkTile
						brand="kitaru"
						className="size-7 rounded-md [&>svg]:size-4.5"
					/>
				}
				render={<Link to="/agents" />}
			/>
			<RailGap />
			<KitaruRailSections
				active={active}
				renderLink={(section) => <Link to={listPaths[section]} />}
			/>
			<RailSpacer />
			<RailItem
				label="Settings"
				icon={<Settings size={20} />}
				active={active === "settings"}
				render={<Link to="/settings" />}
			/>
			{account}
		</Rail>
	);
}
