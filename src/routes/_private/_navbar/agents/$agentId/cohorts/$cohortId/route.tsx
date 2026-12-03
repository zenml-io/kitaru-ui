import { Button } from "@zenml/hashi/primitives/button";
import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { agentTabCrumb } from "../../-agent-tab-crumb";
import {
	CohortDetailLoading,
	cohortQueries,
} from "@zenml/shared-kitaru/modules/cohorts";
import {
	evaluationQueries,
	MAX_EVALUATION_PAGE_SIZE,
} from "@zenml/shared-kitaru/modules/evaluations";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/cohorts/$cohortId"
)({
	component: Outlet,
	pendingComponent: CohortDetailLoading,
	notFoundComponent: CohortNotFound,
	loader: async ({ context, params }) => {
		// Scores belong to the Sessions tab, which shows its own error, so a
		// failed evaluations request never holds the page.
		void context.queryClient.prefetchQuery(
			evaluationQueries.list(context, {
				cohortId: params.cohortId,
				size: MAX_EVALUATION_PAGE_SIZE,
			})
		);
		// Either request can be the first to report a missing cohort.
		const [cohort] = await ensureQueryDataOr404(
			Promise.all([
				context.queryClient.ensureQueryData(
					cohortQueries.detail(context, params.cohortId)
				),
				context.queryClient.ensureQueryData(
					cohortQueries.versions(context, params.cohortId)
				),
			])
		);
		return {
			crumb: [
				agentTabCrumb(params.agentId, "cohorts"),
				{ label: cohort.name, disabled: false, mono: true },
			],
		};
	},
});

function CohortNotFound() {
	const { agentId } = Route.useParams();
	return (
		<DetailNotFound
			resource="cohort"
			back={
				<Button
					variant="outline"
					size="sm"
					render={<Link to="/agents/$agentId/cohorts" params={{ agentId }} />}
				>
					Back to cohorts
				</Button>
			}
		/>
	);
}
