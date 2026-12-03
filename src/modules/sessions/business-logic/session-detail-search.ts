import type { SearchSchemaInput } from "@tanstack/react-router";
import { z } from "zod";
import {
	DEFAULT_SESSION_DETAIL_SEARCH,
	sessionTabs,
	type SessionDetailSearch,
} from "@zenml/shared-kitaru/modules/sessions";

const sessionDetailSearchSchema = z.object({
	tab: z.enum(sessionTabs).catch(DEFAULT_SESSION_DETAIL_SEARCH.tab),
});

/** Marks every search param optional when navigating to a session. */
export type SessionDetailSearchInput = SearchSchemaInput &
	Partial<SessionDetailSearch>;

export function validateSessionDetailSearch(
	search: SessionDetailSearchInput
): SessionDetailSearch {
	return sessionDetailSearchSchema.parse(search);
}
