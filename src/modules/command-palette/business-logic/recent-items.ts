import type { KitaruFindType } from "@zenml/shared-kitaru/modules/find";
import { z } from "zod";
import { buildLocalStorageKey } from "@/shared/utils/storage-key";

const MAX_RECENT_ITEMS = 10;

/** Per user, so someone signing in after another person never sees their places. */
function recentItemsKey(userId: string) {
	return buildLocalStorageKey(`command-palette.recent.${userId}`);
}

const id = z.string().min(1);

const destinationSchema = z.discriminatedUnion("to", [
	z.object({
		to: z.literal("/agents/$agentId/sessions"),
		params: z.object({ agentId: id }),
	}),
	z.object({
		to: z.literal("/sessions/$sessionId"),
		params: z.object({ sessionId: id }),
	}),
	z.object({
		to: z.literal("/agents/$agentId/insights/$insightId"),
		params: z.object({ agentId: id, insightId: id }),
	}),
	z.object({
		to: z.literal("/agents/$agentId/investigations/$investigationId"),
		params: z.object({ agentId: id, investigationId: id }),
	}),
	z.object({
		to: z.literal("/agents/$agentId/cohorts/$cohortId"),
		params: z.object({ agentId: id, cohortId: id }),
	}),
	z.object({
		to: z.literal("/experiments/$experimentId"),
		params: z.object({ experimentId: id }),
	}),
]);

const recentItemSchema = z.object({
	id: z.string(),
	type: z.enum({
		agent: "agent",
		session: "session",
		insight: "insight",
		investigation: "investigation",
		cohort: "cohort",
		experiment: "experiment",
	} satisfies Record<KitaruFindType, KitaruFindType>),
	label: z.string(),
	description: z.string().optional(),
	destination: destinationSchema,
});

export type RecentItem = z.infer<typeof recentItemSchema>;

export function getRecentItems(userId: string): RecentItem[] {
	try {
		const stored = localStorage.getItem(recentItemsKey(userId));
		if (!stored) return [];

		const items: unknown = JSON.parse(stored);
		if (!Array.isArray(items)) return [];
		return items.flatMap((item) => {
			const parsed = recentItemSchema.safeParse(item);
			return parsed.success ? [parsed.data] : [];
		});
	} catch {
		return [];
	}
}

export function addRecentItem(userId: string, item: RecentItem): void {
	try {
		const existing = getRecentItems(userId);
		const filtered = existing.filter((x) => x.id !== item.id);

		const updated = [item, ...filtered].slice(0, MAX_RECENT_ITEMS);
		localStorage.setItem(recentItemsKey(userId), JSON.stringify(updated));
	} catch {
		// Without storage nothing is remembered
	}
}
