import {
	DEFAULT_EVALUATORS_LIST_SEARCH,
	EvaluatorsListPageContainer,
	EvaluatorsListRouteProvider,
	EvaluatorsLoading,
	evaluatorQueries,
	evaluatorsListSearchToFilters,
	parseEvaluatorsListSearch,
	type EvaluatorsListSearch,
} from "@zenml/shared-kitaru/modules/evaluators";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import {
	createFileRoute,
	stripSearchParams,
	type SearchSchemaInput,
} from "@tanstack/react-router";
import { LinkToEvaluator } from "@/shared/router/evaluators-route-adapter";

function validateEvaluatorsSearch(
	search: SearchSchemaInput & Partial<EvaluatorsListSearch>
): EvaluatorsListSearch {
	return parseEvaluatorsListSearch(search);
}

export const Route = createFileRoute("/_private/_navbar/evaluators/")({
	component: EvaluatorsListRoute,
	validateSearch: validateEvaluatorsSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_EVALUATORS_LIST_SEARCH)],
	},
	head: () => ({
		meta: [{ title: buildPageTitles("Evaluators") }],
	}),
	pendingComponent: EvaluatorsLoading,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		// Built the way the screen builds its own first page, so the two hash to
		// one query key and the prefetch is not thrown away.
		await context.queryClient.ensureQueryData(
			evaluatorQueries.list(context, evaluatorsListSearchToFilters(deps))
		);
	},
});

function EvaluatorsListRoute() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<EvaluatorsListRouteProvider
			state={search}
			navigation={{
				updateSearch: (next) =>
					navigate({
						search: (prev) => ({ ...prev, ...next }),
						replace: true,
					}),
			}}
		>
			<EvaluatorsListPageContainer LinkToEvaluator={LinkToEvaluator} />
		</EvaluatorsListRouteProvider>
	);
}
