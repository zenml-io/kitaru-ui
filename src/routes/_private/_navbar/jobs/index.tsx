import {
	JobsListPageContainer,
	JobsListRouteProvider,
	JobsLoading,
	jobQueries,
	jobsListSearchToFilters,
} from "@zenml/shared-kitaru/modules/jobs";
import {
	DEFAULT_JOBS_SEARCH_PARAMS,
	fromJobsSearch,
	toJobsSearch,
	validateJobsSearch,
} from "@/modules/jobs/business-logic/jobs-search-schema";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/jobs/")({
	component: JobsListRoute,
	validateSearch: validateJobsSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_JOBS_SEARCH_PARAMS)],
	},
	head: () => ({
		meta: [{ title: buildPageTitles("Jobs") }],
	}),
	pendingComponent: JobsLoading,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, deps }) => {
		// Built the same way the screen builds its own, so the two hash to one
		// query key and the prefetch is not thrown away.
		await context.queryClient.ensureQueryData(
			jobQueries.list(context, jobsListSearchToFilters(toJobsSearch(deps)))
		);
		return { crumb: { label: "Jobs" } };
	},
});

function JobsListRoute() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<JobsListRouteProvider
			state={toJobsSearch(search)}
			navigation={{
				updateSearch: (next) =>
					navigate({
						search: (prev) =>
							fromJobsSearch({ ...toJobsSearch(prev), ...next }),
						replace: true,
					}),
			}}
		>
			<JobsListPageContainer />
		</JobsListRouteProvider>
	);
}
