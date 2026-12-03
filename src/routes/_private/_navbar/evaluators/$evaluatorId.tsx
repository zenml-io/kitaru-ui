import {
	EvaluatorDetailContainer,
	EvaluatorDetailLoading,
	evaluatorQueries,
} from "@zenml/shared-kitaru/modules/evaluators";
import { createFileRoute } from "@tanstack/react-router";
import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import { DefaultPageNotFound } from "@/modules/root/ui/DefaultPageNotFound";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { buildPageTitles } from "@/shared/utils/build-page-titles";

export const Route = createFileRoute(
	"/_private/_navbar/evaluators/$evaluatorId"
)({
	component: EvaluatorDetailRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Evaluator") }],
	}),
	pendingComponent: EvaluatorDetailLoading,
	notFoundComponent: DefaultPageNotFound,
	loader: async ({ context, params }) => {
		const [evaluator] = await ensureQueryDataOr404(
			Promise.all([
				context.queryClient.ensureQueryData(
					evaluatorQueries.detail(context, params.evaluatorId)
				),
				context.queryClient.ensureQueryData(
					evaluatorQueries.versions(context, params.evaluatorId)
				),
			])
		);
		return { crumb: { label: evaluator.name, disabled: false, mono: true } };
	},
});

function EvaluatorDetailRoute() {
	const { evaluatorId } = Route.useParams();
	return (
		<EvaluatorDetailContainer
			evaluatorId={evaluatorId}
			onPageHeaderChange={useSetPageHeader()}
		/>
	);
}
