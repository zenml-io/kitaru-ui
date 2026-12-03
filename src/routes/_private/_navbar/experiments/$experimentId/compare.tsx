import {
	experimentQueries,
	ExperimentRunComparisonContainer,
} from "@zenml/shared-kitaru/modules/experiments";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

/**
 * The two runs to read against each other, newest first. Run numbers are
 * per-experiment and the experiment is already in the path, so — unlike the
 * board's `?exp=&a=&b=` — there is nothing left for an `exp` param to place.
 *
 * A pair that names no run, or names one run twice, is validated through to the
 * screen rather than rejected here: the URL is legal, it is the pair that is
 * wrong, and the screen can say so far better than a redirect can.
 */
const searchSchema = z.object({
	a: z.coerce.number().int().positive(),
	b: z.coerce.number().int().positive(),
});

export const Route = createFileRoute(
	"/_private/_navbar/experiments/$experimentId/compare"
)({
	validateSearch: searchSchema,
	component: ExperimentRunComparisonRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Compare runs") }],
	}),
	pendingComponent: () => <DetailLoading label="Loading run comparison" />,
	loader: async ({ context, params }) => {
		await context.queryClient.ensureQueryData(
			experimentQueries.runs(context, { experimentId: params.experimentId })
		);
		return { crumb: { label: "Compare" } };
	},
});

function ExperimentRunComparisonRoute() {
	const { experimentId } = Route.useParams();
	const { a, b } = Route.useSearch();

	return (
		<ExperimentRunComparisonContainer
			experimentId={experimentId}
			candidateRunNumber={a}
			baselineRunNumber={b}
		/>
	);
}
