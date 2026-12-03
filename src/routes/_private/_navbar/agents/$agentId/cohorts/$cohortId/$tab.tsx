import type { DetailTabLinkProps } from "@zenml/hashi/components/DetailFrame";
import {
	CohortDetailContainer,
	CohortDetailLoading,
	cohortQueries,
	cohortTabLabels,
	isCohortTab,
	latestCohortVersion,
	type CohortTab,
} from "@zenml/shared-kitaru/modules/cohorts";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import {
	createFileRoute,
	Link,
	notFound,
	useParams,
} from "@tanstack/react-router";

const cohortRoute = "/_private/_navbar/agents/$agentId/cohorts/$cohortId";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/cohorts/$cohortId/$tab"
)({
	params: {
		parse: ({ tab }) => {
			if (!isCohortTab(tab)) throw notFound();
			return { tab };
		},
	},
	component: CohortDetailRoute,
	head: ({ params }) => ({
		meta: [{ title: buildPageTitles(cohortTabLabels[params.tab]) }],
	}),
	pendingComponent: CohortDetailLoading,
	loader: async ({ context, params }) => {
		if (params.tab !== "sessions") return;
		// Sessions belong to a version, so that has to resolve before them.
		const versions = await context.queryClient.ensureQueryData(
			cohortQueries.versions(context, params.cohortId)
		);
		const latest = latestCohortVersion(versions.items);
		if (latest) {
			await context.queryClient.ensureQueryData(
				cohortQueries.sessions(context, latest.id)
			);
		}
	},
});

/**
 * A link to one of the open cohort's tabs. Module-level, so the frame's tab
 * links keep their identity across renders; the tab trigger's role, state and
 * class arrive in `props`.
 */
function CohortTabLink({ tab, ...props }: DetailTabLinkProps<CohortTab>) {
	const { agentId, cohortId } = useParams({ from: cohortRoute });
	return (
		<Link
			to="/agents/$agentId/cohorts/$cohortId/$tab"
			params={{ agentId, cohortId, tab }}
			{...props}
		/>
	);
}

function CohortDetailRoute() {
	const { agentId, cohortId, tab } = Route.useParams();
	const navigate = Route.useNavigate();

	return (
		<CohortDetailContainer
			cohortId={cohortId}
			tab={tab}
			LinkToTab={CohortTabLink}
			onDeleted={() =>
				navigate({ to: "/agents/$agentId/cohorts", params: { agentId } })
			}
		/>
	);
}
