import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import {
	WorkerDetailContainer,
	WorkerDetailLoading,
	workerQueries,
} from "@zenml/shared-kitaru/modules/workers";
import { taskQueries } from "@zenml/shared-kitaru/modules/tasks";
import { DetailNotFound } from "@zenml/hashi/components/DetailNotFound";
import { Button } from "@zenml/hashi/primitives/button";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/workers/$workerId")({
	component: WorkerDetailRoute,
	pendingComponent: WorkerDetailLoading,
	notFoundComponent: WorkerNotFound,
	loader: async ({ context, params }) => {
		// Warms the tasks section's first page (no cursor hashes to the same key)
		// without holding or failing the page on it.
		void context.queryClient.prefetchQuery(
			taskQueries.list(context, { workerId: params.workerId })
		);
		const worker = await ensureQueryDataOr404(
			context.queryClient.ensureQueryData(
				workerQueries.detail(context, params.workerId)
			)
		);
		return { crumb: { label: worker.name, disabled: false, mono: true } };
	},
	head: ({ loaderData }) => ({
		meta: [{ title: buildPageTitles(loaderData?.crumb.label ?? "Worker") }],
	}),
});

function WorkerDetailRoute() {
	const { workerId } = Route.useParams();
	return (
		<WorkerDetailContainer
			workerId={workerId}
			onPageHeaderChange={useSetPageHeader()}
		/>
	);
}

function WorkerNotFound() {
	return (
		<DetailNotFound
			resource="worker"
			back={
				<Button variant="outline" size="sm" render={<Link to="/workers" />}>
					Back to workers
				</Button>
			}
		/>
	);
}
