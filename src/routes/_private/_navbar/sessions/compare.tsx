import { agentQueries } from "@zenml/shared-kitaru/modules/agents";
import { evaluationQueries } from "@zenml/shared-kitaru/modules/evaluations";
import { nodeQueries } from "@zenml/shared-kitaru/modules/nodes";
import { replayQueries } from "@zenml/shared-kitaru/modules/replays";
import { sessionQueries } from "@zenml/shared-kitaru/modules/sessions";
import { agentTabCrumbs } from "@/shared/router/agent-crumbs";
import { validateSessionCompareSearch } from "@/modules/sessions/business-logic/session-compare-search";
import { SessionComparisonContainer } from "@zenml/shared-kitaru/modules/sessions";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { SessionNotFound } from "./-session-not-found";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/sessions/compare")({
	validateSearch: validateSessionCompareSearch,
	loaderDeps: ({ search }) => search,
	component: SessionCompareRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Compare sessions") }],
	}),
	pendingComponent: () => <DetailLoading label="Loading session comparison" />,
	notFoundComponent: SessionNotFound,
	loader: async ({ context, deps }) => {
		// Comparing needs two sides; without them there is nothing to render.
		if (!deps.left || !deps.right) throw redirect({ to: "/sessions" });

		const [left] = await Promise.all(
			[deps.left, deps.right].map(async (sessionId) => {
				const [session] = await Promise.all([
					ensureQueryDataOr404(
						context.queryClient.ensureQueryData(
							sessionQueries.detail(context, sessionId)
						)
					),
					context.queryClient.ensureQueryData(
						evaluationQueries.list(context, { sessionId })
					),
					context.queryClient.ensureQueryData(
						nodeQueries.forSession(context, sessionId)
					),
					// Whether a replay produced this side, which is what names the
					// pair's original and replay.
					context.queryClient.ensureQueryData(
						replayQueries.list(context, { resultSessionId: sessionId })
					),
				]);
				return session;
			})
		);

		// Sides are always picked from one agent's sessions, so the left one
		// stands for both in the trail.
		const agent = await context.queryClient.ensureQueryData(
			agentQueries.detail(context, left.agentId)
		);
		return {
			crumb: [...agentTabCrumbs(agent, "sessions"), { label: "Compare" }],
		};
	},
});

function SessionCompareRoute() {
	const { left, right } = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<SessionComparisonContainer
			leftSessionId={left}
			rightSessionId={right}
			onSwap={() => navigate({ search: { left: right, right: left } })}
		/>
	);
}
