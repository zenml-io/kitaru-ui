import { agentTabCrumb } from "../-agent-tab-crumb";
import {
	NewExperimentContainer,
	ExperimentFormLoading,
	experimentQueries,
} from "@zenml/shared-kitaru/modules/experiments";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { agentQueries } from "@zenml/shared-kitaru/modules/agents";
import { cohortQueries } from "@zenml/shared-kitaru/modules/cohorts";
import { evaluatorQueries } from "@zenml/shared-kitaru/modules/evaluators";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";

const searchSchema = z.object({
	cohort: z.string().optional(),
	version: z.string().optional(),
});

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/experiments/new"
)({
	validateSearch: searchSchema,
	component: NewExperimentRoute,
	head: () => ({ meta: [{ title: buildPageTitles("New experiment") }] }),
	pendingComponent: ExperimentFormLoading,
	loader: async ({ context, params }) => {
		await Promise.all([
			context.queryClient.ensureQueryData(
				agentQueries.detail(context, params.agentId)
			),
			context.queryClient.ensureQueryData(
				agentQueries.versions(context, params.agentId)
			),
			context.queryClient.ensureQueryData(
				cohortQueries.list(context, { agentId: params.agentId })
			),
			context.queryClient.ensureQueryData(evaluatorQueries.list(context)),
			context.queryClient.ensureQueryData(
				experimentQueries.list(context, { agentId: params.agentId })
			),
		]);
		return {
			crumb: [
				agentTabCrumb(params.agentId, "experiments"),
				{ label: "New", disabled: false },
			],
		};
	},
});

function NewExperimentRoute() {
	const { agentId } = Route.useParams();
	const { cohort } = Route.useSearch();
	const navigate = useNavigate();

	return (
		<NewExperimentContainer
			agentId={agentId}
			initialCohortId={cohort}
			onCreated={(experiment) => {
				toast.success(`${experiment.name} created.`);
				navigate({
					to: "/experiments/$experimentId",
					params: { experimentId: experiment.id },
				});
			}}
			onCreateAndRun={(experiment) => {
				// Creating starts nothing, so the run form is where a first run is
				// actually picked — the toast would only be noise in front of it.
				navigate({
					to: "/experiments/$experimentId/run",
					params: { experimentId: experiment.id },
				});
			}}
			onDiscard={() =>
				navigate({
					to: "/agents/$agentId/experiments",
					params: { agentId },
				})
			}
		/>
	);
}
