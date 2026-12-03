import { Outlet } from "@tanstack/react-router";
import { Skeleton } from "@zenml/hashi/primitives/skeleton";
import { Suspense } from "react";
import { PageHeaderStore } from "@zenml/shared-kitaru/feature/page-header-store";
import { AppPageHeaderContainer } from "../feature/AppPageHeaderContainer";
import { AppRailContainer } from "../feature/AppRailContainer";
import { UserDropdownContainer } from "../feature/UserDropdownContainer";

/** The prototype's shell: the rail on Kaizen's ground, the page in a card beside it. */
export function ShellLayout() {
	return (
		<div className="flex h-full min-h-0 flex-1 bg-background">
			<AppRailContainer
				account={
					<Suspense
						fallback={<Skeleton className="mt-1.5 size-8 rounded-full" />}
					>
						<UserDropdownContainer />
					</Suspense>
				}
			/>
			<div className="flex min-w-0 flex-1 py-2 pr-2">
				{/* The header follows its own width, not the window's, as it folds its crumbs. */}
				<div className="@container flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
					<PageHeaderStore>
						<AppPageHeaderContainer />
						<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
							<Outlet />
						</div>
					</PageHeaderStore>
				</div>
			</div>
		</div>
	);
}
