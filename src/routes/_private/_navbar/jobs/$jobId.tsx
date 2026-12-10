import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import { Button } from "@zenml/hashi/primitives/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import {
	jobQueries,
	JobDetailContainer,
	JobDetailLoading,
} from "@zenml/shared-kitaru/modules/jobs";
import { shortId } from "@zenml/shared-kitaru/utils/short-id";
import { LinkToWorker } from "@/shared/router/workers-route-adapter";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { buildPageTitles } from "@/shared/utils/build-page-titles";

export const Route = createFileRoute("/_private/_navbar/jobs/$jobId")({
	component: JobDetailRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Job") }],
	}),
	pendingComponent: JobDetailLoading,
	notFoundComponent: JobNotFound,
	loader: async ({ context, params }) => {
		await ensureQueryDataOr404(
			context.queryClient.ensureQueryData(
				jobQueries.detail(context, params.jobId)
			)
		);
		// Jobs has no layout route of its own, so the detail page names the list
		// above it.
		return {
			crumb: [
				{ label: "Jobs", link: { to: "/jobs" } },
				// A job has no name, so its short id is what the trail can call it.
				{ label: shortId(params.jobId), disabled: false, mono: true },
			],
		};
	},
});

function JobDetailRoute() {
	const { jobId } = Route.useParams();
	return (
		<JobDetailContainer
			jobId={jobId}
			LinkToWorker={LinkToWorker}
			onPageHeaderChange={useSetPageHeader()}
		/>
	);
}

function JobNotFound() {
	return (
		<DetailNotFound
			resource="job"
			back={
				<Button variant="outline" size="sm" render={<Link to="/jobs" />}>
					Back to jobs
				</Button>
			}
		/>
	);
}
