import type { SearchSchemaInput } from "@tanstack/react-router";
import {
	DEFAULT_INSIGHT_REPORTS_SEARCH,
	decodeInsightReportConditions,
	encodeInsightReportConditions,
	type InsightReportsSearch,
} from "@zenml/shared-kitaru/modules/insights";
import { z } from "zod";

/**
 * Report filters travel as one `operator~value` entry per value under their
 * field's param; entries the app does not understand are dropped.
 */
export const insightsSearchSchema = z.object({
	status: z.array(z.string()).catch([]),
	provider: z.array(z.string()).catch([]),
	name: z.array(z.string()).catch([]),
	title: z.array(z.string()).catch([]),
	import_id: z.array(z.string()).catch([]),
	experiment_id: z.array(z.string()).catch([]),
	experiment_run_id: z.array(z.string()).catch([]),
});

type InsightsSearchParams = z.infer<typeof insightsSearchSchema>;

export type InsightsSearchParamsInput = SearchSchemaInput &
	Partial<InsightsSearchParams>;

export function validateInsightsSearch(
	search: InsightsSearchParamsInput
): InsightsSearchParams {
	return insightsSearchSchema.parse(search);
}

/** The URL shape as the new insights tab's state. */
export function toInsightReportsSearch(
	params: Partial<InsightsSearchParams>
): InsightReportsSearch {
	return { conditions: decodeInsightReportConditions(params) };
}

export function fromInsightReportsSearch(
	search: InsightReportsSearch
): InsightsSearchParams {
	return encodeInsightReportConditions(search.conditions);
}

/** Defaults stay out of the URL. */
export const DEFAULT_INSIGHTS_SEARCH_PARAMS: Partial<InsightsSearchParams> =
	fromInsightReportsSearch(DEFAULT_INSIGHT_REPORTS_SEARCH);
