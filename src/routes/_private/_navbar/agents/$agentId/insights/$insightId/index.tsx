import { InsightDetailPageContainer } from "@zenml/shared-kitaru/modules/insights";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";

// An insight renders its own chrome, never the agent header and tabs, as an
// investigation does.

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/insights/$insightId/"
)({
	component: InsightDetailRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Insight") }] }),
	pendingComponent: () => <DetailLoading label="Loading insight" />,
});

function InsightDetailRoute() {
	const { insightId } = Route.useParams();
	return <InsightDetailPageContainer insightId={insightId} />;
}
