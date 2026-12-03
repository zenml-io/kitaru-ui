import { agentQueries } from "@zenml/shared-kitaru/modules/agents";
import { cohortQueries } from "@zenml/shared-kitaru/modules/cohorts";
import {
	experimentQueries,
	RunExperimentContainer,
	ExperimentFormLoading,
} from "@zenml/shared-kitaru/modules/experiments";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { Button } from "@zenml/hashi/primitives/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_private/_navbar/experiments/$experimentId/run"
)({
	component: RunExperimentRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Run experiment") }] }),
	pendingComponent: ExperimentFormLoading,
	notFoundComponent: () => (
		<DetailNotFound
			resource="experiment"
			back={
				<Button variant="outline" size="sm" render={<Link to="/agents" />}>
					Back to agents
				</Button>
			}
		/>
	),
	loader: async ({ context, params }) => {
		// The form drafts against the experiment's agent, so it is only known
		// once the experiment is.
		const [experiment, runs] = await Promise.all([
			ensureQueryDataOr404(
				context.queryClient.ensureQueryData(
					experimentQueries.detail(context, params.experimentId)
				)
			),
			context.queryClient.ensureQueryData(
				experimentQueries.runs(context, { experimentId: params.experimentId })
			),
		]);
		const latestRun = runs.items.reduce<
			(typeof runs.items)[number] | undefined
		>(
			(latest, run) => (!latest || run.number > latest.number ? run : latest),
			undefined
		);
		await Promise.all([
			context.queryClient.ensureQueryData(
				agentQueries.detail(context, experiment.agentId)
			),
			context.queryClient.ensureQueryData(
				agentQueries.versions(context, experiment.agentId)
			),
			context.queryClient.ensureQueryData(
				cohortQueries.list(context, { agentId: experiment.agentId })
			),
			// Names the cohort the form should open on.
			latestRun
				? context.queryClient.ensureQueryData(
						cohortQueries.version(context, latestRun.cohortVersionId)
					)
				: undefined,
		]);
		return { crumb: { label: "Run" } };
	},
});

function RunExperimentRoute() {
	const { experimentId } = Route.useParams();
	const navigate = useNavigate();

	return (
		<RunExperimentContainer
			experimentId={experimentId}
			// The new run is read on the experiment screen, selected in its rail.
			onStarted={(run) =>
				navigate({
					to: "/experiments/$experimentId",
					params: { experimentId },
					search: { run: run.number },
				})
			}
			onCancel={() =>
				navigate({ to: "/experiments/$experimentId", params: { experimentId } })
			}
		/>
	);
}
