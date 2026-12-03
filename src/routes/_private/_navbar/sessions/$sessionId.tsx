import { SessionNotFound } from "./-session-not-found";
import { useSetPageHeader } from "@zenml/shared-kitaru/feature/page-header-store";
import { DetailLoading } from "@zenml/hashi/components/DetailLoading";
import { ensureQueryDataOr404 } from "@/shared/router/utils/ensure-query-data-or-404";
import {
	DEFAULT_SESSION_DETAIL_SEARCH,
	formatSessionNumber,
} from "@zenml/shared-kitaru/modules/sessions";
import { useMemo } from "react";
import { annotationQueries } from "@zenml/shared-kitaru/modules/annotations";
import { agentQueries } from "@zenml/shared-kitaru/modules/agents";
import { sessionQueries } from "@zenml/shared-kitaru/modules/sessions";
import { agentTabCrumbs } from "@/shared/router/agent-crumbs";
import { validateSessionDetailSearch } from "@/modules/sessions/business-logic/session-detail-search";
import {
	SessionDetailContainer,
	SessionDetailRouteProvider,
} from "@zenml/shared-kitaru/modules/sessions";
import { buildPageTitles } from "@/shared/utils/build-page-titles";
import { useQuery } from "@tanstack/react-query";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import { getCurrentAccountId } from "@/modules/users/domain/current-account-id";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

export const Route = createFileRoute("/_private/_navbar/sessions/$sessionId")({
	validateSearch: validateSessionDetailSearch,
	search: {
		middlewares: [stripSearchParams(DEFAULT_SESSION_DETAIL_SEARCH)],
	},
	loaderDeps: ({ search }) => search,
	component: SessionDetailRoute,
	head: () => ({
		meta: [{ title: buildPageTitles("Session") }],
	}),
	pendingComponent: () => <DetailLoading label="Loading session" />,
	notFoundComponent: SessionNotFound,
	loader: async ({ context, params }) => {
		const session = await ensureQueryDataOr404(
			context.queryClient.ensureQueryData(
				sessionQueries.detail(context, params.sessionId)
			)
		);
		const agent = await context.queryClient.ensureQueryData(
			agentQueries.detail(context, session.agentId)
		);
		return {
			crumb: [
				...agentTabCrumbs(agent, "sessions"),
				{ label: formatSessionNumber(session.number), mono: true },
			],
		};
	},
});

function SessionDetailRoute() {
	const { sessionId } = Route.useParams();
	const { tab } = Route.useSearch();
	const runtime = useKitaruApiRuntime();
	// Straight off the token's own `sub` claim rather than through
	// `useCurrentUser`: that hook is a SUSPENSE query whose fetcher resolves to
	// undefined on a server authenticating nobody, which throws "data is
	// undefined" and takes the whole session screen down on `auth_scheme=none`.
	// Who the reader is is a claim we already hold, not a request.
	const currentAccountId = getCurrentAccountId();

	// Accounts are host-owned, so the shared module takes a resolver rather than
	// reaching for `/api/v1/accounts` itself. One page names every author a
	// session's notes can have, without a request per owner id.
	//
	// Non-suspense and gated on there BEING notes: this is a hot screen, and
	// most sessions carry none. This shares the record's notes query.
	const { data: notesPage } = useQuery(
		annotationQueries.list(runtime, { sessionId, manualOnly: true })
	);
	const { data: accounts } = useQuery({
		...userQueries.list(runtime),
		enabled: (notesPage?.items.length ?? 0) > 0,
	});
	const nameByAccountId = useMemo(
		() => new Map((accounts?.items ?? []).map((user) => [user.id, user.name])),
		[accounts]
	);

	return (
		<SessionDetailRouteProvider state={{ tab }}>
			<SessionDetailContainer
				sessionId={sessionId}
				onPageHeaderChange={useSetPageHeader()}
				currentAccountId={currentAccountId}
				resolveAuthorName={(ownerId) => nameByAccountId.get(ownerId)}
			/>
		</SessionDetailRouteProvider>
	);
}
