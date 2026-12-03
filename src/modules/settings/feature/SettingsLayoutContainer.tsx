import { Link, Outlet, useLocation } from "@tanstack/react-router";
import {
	SettingsNav,
	type SettingsNavItem,
} from "@zenml/hashi/components/SettingsNav";
import { SettingsLayout } from "../ui/SettingsLayout";

type SettingsPath =
	| "/settings/profile"
	| "/settings/members"
	| "/settings/secrets"
	| "/settings/api-keys";

export function SettingsLayoutContainer() {
	// The path itself, not useMatchRoute: its matcher is a stable function, so
	// the compiled render would keep the first page's highlight.
	const pathname = useLocation({ select: (location) => location.pathname });

	function item(label: string, to: SettingsPath): SettingsNavItem {
		return {
			label,
			// A secret's own page still marks Secrets.
			current: pathname === to || pathname.startsWith(`${to}/`),
			render: <Link to={to} />,
		};
	}

	return (
		<SettingsLayout
			nav={
				<SettingsNav
					aria-label="Settings"
					filterLabel="Filter settings"
					emptyLabel="No settings match"
					groups={[
						{
							heading: "Workspace",
							items: [
								item("Members", "/settings/members"),
								item("Secrets", "/settings/secrets"),
								item("API keys", "/settings/api-keys"),
							],
						},
						{
							heading: "Account",
							items: [item("Profile", "/settings/profile")],
						},
					]}
				/>
			}
		>
			<Outlet />
		</SettingsLayout>
	);
}
