import { Toaster } from "@zenml/hashi/primitives/sonner";
import { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { KitaruApiClient } from "@zenml/shared-kitaru/api";

function RootLayout() {
	return (
		<div className="flex h-dvh flex-col">
			<HeadContent />
			<Outlet />
			<Toaster position="top-center" />
			<TanStackRouterDevtools />
		</div>
	);
}

type RouterContext = {
	queryClient: QueryClient;
	kitaruApiClient: KitaruApiClient;
	scopeKey: string;
};

export const Route = createRootRouteWithContext<RouterContext>()({
	component: RootLayout,
});
