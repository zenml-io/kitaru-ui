import { serverInfoQueries } from "@/modules/root/business-logic/server-info-queries";
import { requiresLogin } from "@/modules/root/domain/server-info";
import { getAuthToken } from "@/shared/api/utils/auth-token";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import {
	hasFinishedSurvey,
	safeNextPath,
} from "@/modules/survey/domain/survey";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_private")({
	component: PrivateLayout,
	beforeLoad: async ({ context, location }) => {
		if (!getAuthToken()) {
			// A server running without auth accepts every request and rejects every
			// login grant, so sending anyone to the form would lock them out.
			const serverInfo = await context.queryClient.ensureQueryData(
				serverInfoQueries.detail(context)
			);
			if (requiresLogin(serverInfo.authScheme)) {
				throw redirect({ to: "/login", search: { next: location.href } });
			}
		}

		const currentAccount = await context.queryClient.ensureQueryData(
			userQueries.currentUser(context)
		);
		if (
			!hasFinishedSurvey(currentAccount.metadata) &&
			location.pathname !== "/survey"
		) {
			throw redirect({
				to: "/survey",
				search: { next: safeNextPath(location.href) },
			});
		}
	},
});

function PrivateLayout() {
	// Analytics is disabled until the new backend exposes server-info / account
	// endpoints; PageAnalyticsContainer depended on both.
	return <Outlet />;
}
