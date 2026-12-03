import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { annotationQueries } from "@zenml/shared-kitaru/modules/annotations";
import { InvestigationReviewContainer } from "@zenml/shared-kitaru/modules/investigations";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import { PageSpinner } from "@zenml/shared-kitaru/ui/spinner";
import { getCurrentAccountId } from "@/modules/users/domain/current-account-id";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import { buildPageTitles } from "@/shared/utils/build-page-titles";

export const Route = createFileRoute(
	"/_private/_navbar/agents/$agentId/investigations/$investigationId/review"
)({
	loader: async ({ context, params }) => {
		// Every answer the walk has collected, in one request. The container
		// reads it with a suspense query, and the record it opens on is fetched
		// by the session module once the position is known.
		await context.queryClient.ensureQueryData(
			annotationQueries.list(context, {
				investigationId: params.investigationId,
			})
		);
		return { crumb: { label: "Review" } };
	},
	component: InvestigationReviewRoute,
	head: () => ({ meta: [{ title: buildPageTitles("Review") }] }),
	pendingComponent: PageSpinner,
});

function InvestigationReviewRoute() {
	const { agentId, investigationId } = Route.useParams();
	const runtime = useKitaruApiRuntime();
	// Off the token's own `sub` claim rather than through `useCurrentUser`, for
	// the same reason the session screen does it: that hook suspends and
	// resolves to undefined on a server authenticating nobody.
	const currentAccountId = getCurrentAccountId();

	// Accounts are host-owned, so the shared module takes a resolver. Unlike the
	// session screen this is not gated on there being notes: a reviewer walking
	// twenty sessions will write some, and the list is one request for all of
	// them.
	const { data: accounts } = useQuery(userQueries.list(runtime));
	const nameByAccountId = useMemo(
		() => new Map((accounts?.items ?? []).map((user) => [user.id, user.name])),
		[accounts]
	);

	return (
		<InvestigationReviewContainer
			agentId={agentId}
			investigationId={investigationId}
			currentAccountId={currentAccountId}
			resolveAuthorName={(ownerId) => nameByAccountId.get(ownerId)}
			onPageHeaderChange={useSetPageHeader()}
		/>
	);
}
