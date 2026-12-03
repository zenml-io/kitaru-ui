import type { SearchSchemaInput } from "@tanstack/react-router";
import { z } from "zod";

import type { SessionCompareSearch } from "@zenml/shared-kitaru/modules/sessions";

const sessionCompareSearchSchema = z.object({
	left: z.string().catch(""),
	right: z.string().catch(""),
});

export type SessionCompareSearchInput = SearchSchemaInput &
	Partial<SessionCompareSearch>;

export function validateSessionCompareSearch(
	search: SessionCompareSearchInput
): SessionCompareSearch {
	return sessionCompareSearchSchema.parse(search);
}
