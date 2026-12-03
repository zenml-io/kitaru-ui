import type { SearchSchemaInput } from "@tanstack/react-router";
import { z } from "zod";
import {
	DEFAULT_JOBS_LIST_SEARCH,
	parseJobStatusFilter,
	type JobsListSearch,
} from "@zenml/shared-kitaru/modules/jobs";

/**
 * A run id is whatever was typed — nothing here vets it, because the list
 * answers an id that names no run with an empty page. A status the app no
 * longer knows falls back rather than failing the route.
 */
export const jobsSearchSchema = z.object({
	run: z.string().optional().catch(undefined),
	status: z.string().catch(DEFAULT_JOBS_LIST_SEARCH.status),
});

type JobsSearchParams = z.infer<typeof jobsSearchSchema>;

/** Marks every search param optional when navigating to the jobs route. */
export type JobsSearchParamsInput = SearchSchemaInput &
	Partial<JobsSearchParams>;

export function validateJobsSearch(
	search: JobsSearchParamsInput
): JobsSearchParams {
	return jobsSearchSchema.parse(search);
}

/**
 * The URL shape as the shared module's state. No scope travels as `""` rather
 * than as an absent key: a search object carrying `undefined` does not clear
 * the param it replaces, so clearing the field would leave `?run=` standing.
 */
export function toJobsSearch(params: JobsSearchParams): JobsListSearch {
	return {
		run: params.run || undefined,
		status: parseJobStatusFilter(params.status),
	};
}

export function fromJobsSearch(search: JobsListSearch): JobsSearchParams {
	return { run: search.run, status: search.status };
}

/** Defaults stay out of the URL. */
export const DEFAULT_JOBS_SEARCH_PARAMS: JobsSearchParams = fromJobsSearch(
	DEFAULT_JOBS_LIST_SEARCH
);
