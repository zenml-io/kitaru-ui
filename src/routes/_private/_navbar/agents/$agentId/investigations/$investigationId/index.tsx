import { InvestigationLandingContainer } from "@zenml/shared-kitaru/modules/investigations";
import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { createFileRoute } from "@tanstack/react-router";

// An investigation renders its own chrome, never the agent header and tabs —
// the same ruling the session screen follows. The walk is the page.

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/investigations/$investigationId/"
)({
	component: InvestigationLandingRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Investigation") }] }),
	pendingComponent: () => <DetailLoading label="Loading investigation" />,
});

function InvestigationLandingRoute() {
	const { agentId, investigationId } = Route.useParams();

	return (
		<InvestigationLandingContainer
			agentId={agentId}
			investigationId={investigationId}
			onPageHeaderChange={useSetPageHeader()}
		/>
	);
}
