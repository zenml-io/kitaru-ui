import {
	workerQueries,
	WorkersListPageContainer,
	WorkersLoading,
} from "@zenml/shared-kitaru/modules/workers";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";
import { LinkToWorker } from "@/shared/router/workers-route-adapter";

export const Route = createFileRoute("/_private/_navbar/workers/")({
	component: WorkersListRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Workers") }],
	}),
	pendingComponent: WorkersLoading,
	loader: async ({ context }) => {
		// The container's first page asks with no cursor, which hashes to this key.
		await context.queryClient.ensureQueryData(workerQueries.list(context));
	},
});

function WorkersListRoute() {
	return <WorkersListPageContainer LinkToWorker={LinkToWorker} />;
}
