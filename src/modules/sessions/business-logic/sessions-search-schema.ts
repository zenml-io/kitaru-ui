import type { SearchSchemaInput } from "@tanstack/react-router";
import { z } from "zod";
import {
	ALL_VERSIONS,
	DEFAULT_SESSIONS_SEARCH,
	decodeSessionConditions,
	encodeSessionConditions,
	type SessionsSearch,
} from "@zenml/shared-kitaru/modules/sessions";

/**
 * Conditions travel as one `c` entry per row rather than as objects, so a
 * filtered view stays a readable, hand-editable URL. Rows the app no longer
 * understands are dropped instead of failing the route.
 */
export const sessionsSearchSchema = z.object({
	version: z.string().catch(ALL_VERSIONS),
	c: z.array(z.string()).catch([]),
	q: z.string().catch(DEFAULT_SESSIONS_SEARCH.search),
	evaluation_job: z.string().optional().catch(undefined),
});

type SessionsSearchParams = z.infer<typeof sessionsSearchSchema>;

/** Marks every search param optional when navigating to a sessions route. */
export type SessionsSearchParamsInput = SearchSchemaInput &
	Partial<SessionsSearchParams>;

export function validateSessionsSearch(
	search: SessionsSearchParamsInput
): SessionsSearchParams {
	return sessionsSearchSchema.parse(search);
}

/** The URL shape as the shared module's state. */
export function toSessionsSearch(params: SessionsSearchParams): SessionsSearch {
	return {
		version: params.version,
		conditions: decodeSessionConditions(params.c),
		search: params.q,
		evaluationJobId: params.evaluation_job,
	};
}

export function fromSessionsSearch(
	search: SessionsSearch
): SessionsSearchParams {
	return {
		version: search.version,
		c: encodeSessionConditions(search.conditions),
		q: search.search,
		evaluation_job: search.evaluationJobId,
	};
}

/** Defaults stay out of the URL. */
export const DEFAULT_SESSIONS_SEARCH_PARAMS: SessionsSearchParams =
	fromSessionsSearch(DEFAULT_SESSIONS_SEARCH);
