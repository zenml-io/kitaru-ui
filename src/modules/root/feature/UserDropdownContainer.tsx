import { useLogoutUser } from "@/modules/session/business-logic/use-logout-user";
import { Avatar, AvatarFallback } from "@zenml/hashi/primitives/avatar";
import { RailAccount } from "@zenml/hashi/components/Rail";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";
import { Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { HelpMenuSection } from "@/modules/root/ui/HelpMenuSection";
import { serverInfoQueries } from "../business-logic/server-info-queries";
import { LoginCommandContainer } from "./LoginCommandContainer";
import { ThemeSwitcherContainer } from "./ThemeSwitcherContainer";

export function UserDropdownContainer() {
	const router = useRouter();
	const kitaruApiRuntime = useKitaruApiRuntime();
	// Best-effort: the menu — and the support links in it — must stay usable
	// when the server is the thing that's broken.
	const { data: serverInfo } = useQuery(
		serverInfoQueries.detail(kitaruApiRuntime)
	);

	// The new backend has no current-account endpoint yet, so the menu shows a
	// generic identity until one is wired up.
	const resolvedName = "Account";

	const { logoutUser } = useLogoutUser({
		onSuccess: () => {
			router.navigate({ to: "/login", replace: true });
		},
	});

	return (
		<DropdownMenu>
			<RailAccount
				label="User menu"
				avatar={
					<Avatar>
						<AvatarFallback className="text-xs font-semibold">
							{resolvedName.slice(0, 2).toUpperCase()}
						</AvatarFallback>
					</Avatar>
				}
				render={<DropdownMenuTrigger />}
			/>
			<DropdownMenuContent side="right" align="end" className="w-[220px]">
				<DropdownMenuItem render={<Link to="/settings/profile" />}>
					Profile
				</DropdownMenuItem>
				<DropdownMenuItem render={<Link to="/settings/members" />}>
					Settings
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<ThemeSwitcherContainer />
				<DropdownMenuSeparator />
				<LoginCommandContainer />
				<DropdownMenuSeparator />
				<HelpMenuSection />
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={() => logoutUser()}>
					Sign out
				</DropdownMenuItem>
				{serverInfo && (
					<>
						<DropdownMenuSeparator />
						<div className="px-2 py-1.5 font-mono text-xs text-muted-foreground">
							Kitaru {serverInfo.version}
						</div>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
