import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { annotationQueries } from "@zenml/shared-kitaru/modules/annotations";
import { InvestigationSummaryContainer } from "@zenml/shared-kitaru/modules/investigations";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { getCurrentAccountId } from "@/modules/users/domain/current-account-id";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import { buildPageTitles } from "@/shared/utils/build-page-titles";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/investigations/$investigationId/summary"
)({
	loader: async ({ context, params }) => {
		await context.queryClient.ensureQueryData(
			annotationQueries.list(context, {
				investigationId: params.investigationId,
			})
		);
		// The leaf after the investigation's name, which links back to the landing.
		return { crumb: { label: "Summary" } };
	},
	component: InvestigationSummaryRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Summary") }] }),
	pendingComponent: () => <DetailLoading label="Loading summary" />,
});

function InvestigationSummaryRoute() {
	const { agentId, investigationId } = Route.useParams();
	const runtime = useKitaruApiRuntime();
	const currentAccountId = getCurrentAccountId();
	// Names the reviewer in the paste-back prompt. Non-suspense: a prompt that
	// says "Reviewed 11 August" rather than "Reviewed by Zuri, 11 August" is
	// still a true prompt, and this screen must not wait on the account list.
	const { data: accounts } = useQuery(userQueries.list(runtime));
	const reviewerName = accounts?.items.find(
		(user) => user.id === currentAccountId
	)?.name;

	return (
		<InvestigationSummaryContainer
			agentId={agentId}
			investigationId={investigationId}
			reviewerName={reviewerName}
		/>
	);
}
