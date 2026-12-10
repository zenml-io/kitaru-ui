import { createElement, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { linkOptions, useNavigate, useParams } from "@tanstack/react-router";
import {
	FindOrAsk,
	type FindOrAskItem,
	type useFindOrAskState,
} from "@zenml/hashi/components/FindOrAsk";
import { useKitaruApiRuntime } from "@zenml/shared-kitaru/contexts";
import {
	kitaruFindIcon,
	kitaruFindTabs,
	useKitaruFindItems,
	type KitaruFindTarget,
} from "@zenml/shared-kitaru/modules/find";
import { userQueries } from "@/modules/users/business-logic/user-queries";
import {
	addRecentItem,
	getRecentItems,
	type RecentItem,
} from "../business-logic/recent-items";

/** The ⌘K palette: Kitaru's rows plus this browser's recent places. */
export function CommandPaletteContainer({
	state,
}: {
	state: ReturnType<typeof useFindOrAskState>;
}) {
	const { open, setOpen, query, setQuery, tab, setTab } = state;
	const navigate = useNavigate();
	const kitaruApiRuntime = useKitaruApiRuntime();

	// Recent places belong to the signed-in user; the private routes load them before any page
	const { data: currentUser } = useQuery({
		...userQueries.currentUser(kitaruApiRuntime),
		enabled: open,
	});
	const userId = currentUser?.id;

	const { agentId } = useParams({ strict: false });
	const tabs = kitaruFindTabs(agentId);
	const currentTab = tabs.find((t) => t.id === tab)?.id ?? "all";

	const { items, status } = useKitaruFindItems(kitaruApiRuntime, {
		agentId,
		query,
		tab: currentTab,
		enabled: open,
	});

	const openRecent = (recent: RecentItem) => {
		if (userId) addRecentItem(userId, recent);
		navigate(recent.destination);
	};

	const storedRecents = useMemo(
		() => (open && userId ? getRecentItems(userId) : []),
		[open, userId]
	);
	const recents = !query && currentTab === "all" ? storedRecents : [];

	const groups = new Map<string, FindOrAskItem[]>();
	if (recents.length > 0) {
		groups.set(
			"Recent",
			recents.map((recent) => ({
				// A recent item also shows in its own group, so cmdk needs a separate value
				id: `recent:${recent.id}`,
				label: recent.label,
				description: recent.description,
				icon: rowIcon(recent),
				onSelect: () => openRecent(recent),
			}))
		);
	}
	for (const item of items) {
		const target = item.target;
		const rows = groups.get(item.group) ?? [];
		rows.push({
			id: item.id,
			label: item.label,
			description: item.description,
			icon: rowIcon(item),
			onSelect: () => {
				// Go to rows are pages, not places
				if (target.type === "agent-section" || target.type === "page")
					navigate(pageLink(target));
				else
					openRecent({
						id: item.id,
						type: target.type,
						label: item.label,
						description: item.description,
						destination: placeLink(target),
					});
			},
		});
		groups.set(item.group, rows);
	}

	return (
		<FindOrAsk
			open={open}
			onOpenChange={setOpen}
			query={query}
			onQueryChange={setQuery}
			groups={[...groups].map(([heading, rows]) => ({ heading, items: rows }))}
			tabs={tabs}
			tab={currentTab}
			onTabChange={setTab}
			status={status}
			// Kitaru UI has nothing to ask, so the palette only finds
			labels={{ title: "Find" }}
		/>
	);
}

function rowIcon(item: Parameters<typeof kitaruFindIcon>[0]) {
	const icon = kitaruFindIcon(item);
	return (
		icon && createElement(icon, { "aria-hidden": true, className: "size-4" })
	);
}

type PageTarget = Extract<
	KitaruFindTarget,
	{ type: "agent-section" } | { type: "page" }
>;
type PlaceTarget = Exclude<KitaruFindTarget, PageTarget>;

const agentSectionLinks = {
	sessions: (agentId: string) =>
		linkOptions({ to: "/agents/$agentId/sessions", params: { agentId } }),
	insights: (agentId: string) =>
		linkOptions({ to: "/agents/$agentId/insights", params: { agentId } }),
	investigations: (agentId: string) =>
		linkOptions({ to: "/agents/$agentId/investigations", params: { agentId } }),
	cohorts: (agentId: string) =>
		linkOptions({ to: "/agents/$agentId/cohorts", params: { agentId } }),
	experiments: (agentId: string) =>
		linkOptions({ to: "/agents/$agentId/experiments", params: { agentId } }),
} satisfies Record<
	Extract<KitaruFindTarget, { type: "agent-section" }>["section"],
	unknown
>;

const pageLinks = {
	agents: linkOptions({ to: "/agents" }),
	evaluators: linkOptions({ to: "/evaluators" }),
	workers: linkOptions({ to: "/workers" }),
	jobs: linkOptions({ to: "/jobs" }),
	settings: linkOptions({ to: "/settings" }),
} satisfies Record<
	Extract<KitaruFindTarget, { type: "page" }>["page"],
	unknown
>;

function pageLink(target: PageTarget) {
	return target.type === "page"
		? pageLinks[target.page]
		: agentSectionLinks[target.section](target.agentId);
}

function placeLink(target: PlaceTarget) {
	switch (target.type) {
		case "agent":
			return agentSectionLinks.sessions(target.agentId);
		case "session":
			return linkOptions({
				to: "/sessions/$sessionId",
				params: { sessionId: target.sessionId },
			});
		case "insight":
			return linkOptions({
				to: "/agents/$agentId/insights/$insightId",
				params: { agentId: target.agentId, insightId: target.insightId },
			});
		case "investigation":
			return linkOptions({
				to: "/agents/$agentId/investigations/$investigationId",
				params: {
					agentId: target.agentId,
					investigationId: target.investigationId,
				},
			});
		case "cohort":
			return linkOptions({
				to: "/agents/$agentId/cohorts/$cohortId",
				params: { agentId: target.agentId, cohortId: target.cohortId },
			});
		case "experiment":
			return linkOptions({
				to: "/experiments/$experimentId",
				params: { experimentId: target.experimentId },
			});
	}
}
