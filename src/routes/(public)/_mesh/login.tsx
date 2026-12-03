import { serverInfoQueries } from "@/modules/root/business-logic/server-info-queries";
import { requiresLogin } from "@/modules/root/domain/server-info";
import { LoginPage } from "@/modules/session/feature/LoginPage";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

const querySchema = z.object({
	next: z.string().optional(),
});

export const Route = createFileRoute("/(public)/_mesh/login")({
	validateSearch: querySchema,
	beforeLoad: async ({ context }) => {
		// There is nothing to sign in to when the server runs without auth, and
		// every grant it offers would be rejected.
		const serverInfo = await context.queryClient.ensureQueryData(
			serverInfoQueries.detail(context)
		);
		if (!requiresLogin(serverInfo.authScheme)) {
			throw redirect({ to: "/" });
		}
	},
	component: LoginPage,
	head() {
		return {
			meta: [{ title: buildPageTitles("Login") }],
		};
	},
});
