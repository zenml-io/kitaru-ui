import {
	experimentQueries,
	ExperimentDetailContainer,
	type ExperimentViewSelection,
} from "@zenml/shared-kitaru/modules/experiments";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import { ExperimentDetailLoading } from "@zenml/shared-kitaru/modules/experiments";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

/**
 * The three facts the screen is looking at, so a run, a tab and an open
 * evaluation can all be linked to. Defaults are omitted rather than written, so
 * the URL never names something the page is not showing.
 */
const searchSchema = z.object({
	run: z.coerce.number().int().positive().optional(),
	tab: z.enum(["sessions", "insights"]).optional(),
	eval: z.string().optional(),
});

export const Route = createFileRoute(
	"/_private/_navbar/experiments/$experimentId/"
)({
	validateSearch: searchSchema,
	component: ExperimentDetailRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Experiment") }],
	}),
	pendingComponent: ExperimentDetailLoading,
	loader: async ({ context, params }) => {
		await context.queryClient.ensureQueryData(
			experimentQueries.runs(context, { experimentId: params.experimentId })
		);
	},
});

function ExperimentDetailRoute() {
	const { experimentId } = Route.useParams();
	const { run, tab, eval: evaluation } = Route.useSearch();
	const navigate = useNavigate();

	function selectionChanged(next: ExperimentViewSelection) {
		navigate({
			to: "/experiments/$experimentId",
			params: { experimentId },
			search: {
				run: next.run,
				tab:
					next.view === "sessions" || next.view === "insights"
						? next.view
						: undefined,
				eval: next.evaluation,
			},
			// Picking a run is not a place you go back to.
			replace: true,
		});
	}

	return (
		<ExperimentDetailContainer
			experimentId={experimentId}
			onPageHeaderChange={useSetPageHeader()}
			selection={{
				run,
				view: tab === "sessions" || tab === "insights" ? tab : undefined,
				evaluation,
			}}
			onSelectionChange={selectionChanged}
		/>
	);
}
