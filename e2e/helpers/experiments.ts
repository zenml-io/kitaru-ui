import type { components } from "@zenml/shared-kitaru/api/openapi";
import type { CapturedRequest, Mocks } from "./mock-api";

export const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
export const AGENT_ID = "0198f2c1-1111-7f10-9c22-6b1d8e4a5f33";
export const BASELINE_VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f01";
export const RUN_VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f02";
export const COHORT_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f33";
export const COHORT_VERSION_ID = "0198f2c1-5555-7f10-9c22-6b1d8e4a5f33";
export const EXPERIMENT_ID = "0198f2c1-6666-7f10-9c22-6b1d8e4a5f33";
export const RUN_ID = "0198f2c1-7777-7f10-9c22-6b1d8e4a5f77";
export const BASELINE_SESSION_ID = "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f33";

const created = "2026-08-18T09:00:00";
export const stamps = { created, updated: created };
export const emptyPage = { items: [], next_cursor: null };

type AgentVersionResponse = components["schemas"]["AgentVersionResponse"];

export function agentVersion(
	id: string,
	version: number,
	overrides: Partial<AgentVersionResponse> = {}
): AgentVersionResponse {
	return {
		...stamps,
		id,
		owner_id: ACCOUNT_ID,
		agent_id: AGENT_ID,
		version,
		display_version: null,
		description: null,
		run_spec: null,
		capabilities: { tools: [], mcp_servers: [], skills: [] },
		...overrides,
	};
}

/** One cohort recording, which is what the baseline column speaks for. */
export function baselineSession(
	agentVersionId: string | null,
	index: number
): components["schemas"]["SessionWithEvaluationsResponse"] {
	return {
		session: {
			...stamps,
			id: `${BASELINE_SESSION_ID.slice(0, -2)}${String(index).padStart(2, "0")}`,
			owner_id: ACCOUNT_ID,
			number: 28 + index,
			name: null,
			agent_id: AGENT_ID,
			agent_version_id: agentVersionId,
			task_id: null,
			origin: "recorded",
			status: "completed",
			error: null,
			started_at: created,
			ended_at: created,
			external_id: null,
			imported_from: null,
			framework: null,
			adapter_version: null,
			cost: null,
			tokens: null,
			llm_call_count: 0,
			tool_call_count: 0,
			metadata: {},
		},
		evaluations: [],
	};
}

/**
 * The run screen asks `/api/v1/ui/sessions` twice — once for what the run
 * produced, once for the cohort it replayed — and only the second answers this
 * band, so the two are told apart by the cohort version in the filter.
 */
export function cohortScopedSessions(...agentVersionIds: (string | null)[]) {
	return (req: CapturedRequest) =>
		(req.query.filter ?? "").includes(COHORT_VERSION_ID)
			? { next_cursor: null, items: agentVersionIds.map(baselineSession) }
			: { next_cursor: null, items: [] };
}

export function baseMocks(agentVersions: AgentVersionResponse[]): Mocks {
	return {
		"/api/v1/info": { get: { version: "0.0.0", auth_scheme: "none" } },
		"/api/v1/accounts/me": {
			get: {
				...stamps,
				id: ACCOUNT_ID,
				name: "Bart",
				email: "bart@zenml.io",
				is_service_account: false,
				is_admin: true,
				active: true,
				metadata: { finished_onboarding_survey: true },
			},
		},
		"/api/v1/agents/{agent_id}": {
			get: {
				...stamps,
				id: AGENT_ID,
				owner_id: ACCOUNT_ID,
				name: "returns-resolver",
				description: null,
				latest_version: 2,
			},
		},
		"/api/v1/agents/{agent_id}/versions": {
			get: { next_cursor: null, items: agentVersions },
		},
		"/api/v1/cohorts": {
			get: {
				next_cursor: null,
				items: [
					{
						...stamps,
						id: COHORT_ID,
						owner_id: ACCOUNT_ID,
						agent_id: AGENT_ID,
						name: "refund regressions",
						description: null,
						metadata: {},
						latest_version: 1,
					},
				],
			},
		},
		"/api/v1/cohorts/{cohort_id}": {
			get: {
				...stamps,
				id: COHORT_ID,
				owner_id: ACCOUNT_ID,
				agent_id: AGENT_ID,
				name: "refund regressions",
				description: null,
				metadata: {},
				latest_version: 1,
			},
		},
		"/api/v1/cohort-versions/{cohort_version_id}": {
			get: {
				...stamps,
				id: COHORT_VERSION_ID,
				owner_id: ACCOUNT_ID,
				cohort_id: COHORT_ID,
				version: 1,
				display_version: null,
				session_count: 1,
			},
		},
		"/api/v1/cohorts/{cohort_id}/versions": {
			get: {
				next_cursor: null,
				items: [
					{
						...stamps,
						id: COHORT_VERSION_ID,
						owner_id: ACCOUNT_ID,
						cohort_id: COHORT_ID,
						version: 1,
						display_version: null,
						session_count: 1,
					},
				],
			},
		},
		"/api/v1/experiments/{experiment_id}": {
			get: {
				...stamps,
				id: EXPERIMENT_ID,
				owner_id: ACCOUNT_ID,
				agent_id: AGENT_ID,
				name: "cheaper model on refunds",
				description: null,
				override: {
					model: "claude-haiku-4-5",
					system_prompt: null,
					prompt: null,
					model_params: null,
				},
				tool_policy: {
					default: {
						type: "history",
						scope: "baseline",
						on_miss: "passthrough",
					},
					// One named tool, so the band has to say which rather than
					// counting it.
					tools: { lookup_order: { type: "passthrough" } },
				},
				evaluators: [],
			},
		},
		"/api/v1/experiment-runs": {
			get: {
				next_cursor: null,
				items: [
					{
						...stamps,
						id: RUN_ID,
						owner_id: ACCOUNT_ID,
						experiment_id: EXPERIMENT_ID,
						number: 3,
						status: "completed",
						cohort_version_id: COHORT_VERSION_ID,
						agent_version_id: RUN_VERSION_ID,
						evaluate_baselines: false,
						baseline_evaluation_mode: "none",
						started_at: created,
						ended_at: "2026-08-18T09:01:00",
						error: null,
						progress: {
							pending: 0,
							evaluating: 0,
							completed: 1,
							failed: 0,
							canceled: 0,
							total: 1,
						},
					},
				],
			},
		},
		"/api/v1/replays": { get: emptyPage },
		"/api/v1/jobs": { get: emptyPage },
		"/api/v1/tasks": { get: emptyPage },
		"/api/v1/workers": { get: emptyPage },
		"/api/v1/ui/experiment-runs/{experiment_run_id}/evaluation-aggregates": {
			get: [],
		},
		"/api/v1/evaluators": { get: emptyPage },
		"/api/v1/sessions": { get: emptyPage },
		"/api/v1/evaluations": { get: emptyPage },
		"/api/v1/accounts": { get: emptyPage },
	};
}

export const experiment: components["schemas"]["ExperimentResponse"] = {
	...stamps,
	id: EXPERIMENT_ID,
	owner_id: ACCOUNT_ID,
	agent_id: AGENT_ID,
	name: "policy-retry",
	description: "Check policy before retrying a refund.",
	override: { model: "claude-haiku-4-5" },
	tool_policy: {
		default: { type: "history", scope: "baseline", on_miss: "passthrough" },
	},
	evaluators: [{ evaluator: "policy_adherence" }],
};
export const evaluator: components["schemas"]["EvaluatorResponse"] = {
	...stamps,
	id: "0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f01",
	owner_id: ACCOUNT_ID,
	name: "policy_adherence",
	agent_id: null,
	description: "Checks that policy is consulted before issuing a refund.",
	provider: null,
	connection_schema: null,
	logo_url: null,
	latest_version: 1,
	metadata: {},
};
export const cohortVersion: components["schemas"]["CohortVersionResponse"] = {
	...stamps,
	id: COHORT_VERSION_ID,
	owner_id: ACCOUNT_ID,
	cohort_id: COHORT_ID,
	version: 1,
	display_version: null,
	session_count: 1,
};
export const runs: components["schemas"]["ExperimentRunResponse"][] = [
	2, 1,
].map((number) => ({
	...stamps,
	id: number === 2 ? RUN_ID : "0198f2c1-7777-7f10-9c22-6b1d8e4a5f78",
	owner_id: ACCOUNT_ID,
	experiment_id: EXPERIMENT_ID,
	number,
	status: "completed",
	cohort_version_id: COHORT_VERSION_ID,
	agent_version_id: number === 2 ? RUN_VERSION_ID : BASELINE_VERSION_ID,
	evaluate_baselines: false,
	baseline_evaluation_mode: "none",
	started_at: "2026-08-18T09:00:00",
	ended_at: "2026-08-18T09:01:00",
	error: null,
	progress: {
		pending: 0,
		evaluating: 0,
		completed: 1,
		failed: 0,
		canceled: 0,
		total: 1,
	},
}));
const resultIds = [
	"0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f41",
	"0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f42",
];
const recorded = baselineSession(BASELINE_VERSION_ID, 1);
const results = resultIds.map(
	(id, index): components["schemas"]["SessionWithEvaluationsResponse"] => ({
		session: {
			...recorded.session,
			id,
			number: 214 + index,
			origin: "replay",
			agent_version_id: RUN_VERSION_ID,
		},
		evaluations: [
			{
				...stamps,
				id: `0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f4${index}`,
				owner_id: ACCOUNT_ID,
				session_id: id,
				name: "policy_adherence",
				data_type: "bool",
				score: index === 0,
				passed: index === 0,
				evaluator_name: "policy_adherence",
				min_score: 0,
				max_score: 1,
			},
		],
	})
);
export function experimentsMocks(): Mocks {
	const versions = [
		agentVersion(BASELINE_VERSION_ID, 1),
		agentVersion(RUN_VERSION_ID, 2),
	];
	return {
		...baseMocks(versions),
		"/api/v1/agent-versions/{agent_version_id}": {
			get: ({ pathParams }) =>
				versions.find(
					(version) => version.id === pathParams.agent_version_id
				) ?? versions[0]!,
		},
		"/api/v1/cohort-versions/{cohort_version_id}": { get: cohortVersion },
		"/api/v1/experiments": {
			get: { items: [experiment], next_cursor: null },
			post: ({ body }) => ({ ...experiment, ...(body as object) }),
		},
		"/api/v1/experiments/{experiment_id}": { get: experiment },
		"/api/v1/experiment-runs": { get: { items: runs, next_cursor: null } },
		"/api/v1/experiments/{experiment_id}/runs": {
			post: { ...runs[0]!, number: 3, status: "running" },
		},
		"/api/v1/experiment-runs/{experiment_run_id}/cancel": {
			post: { ...runs[0]!, status: "canceling" },
		},
		"/api/v1/evaluators": { get: { items: [evaluator], next_cursor: null } },
		"/api/v1/sessions": {
			get: ({ query }) => ({
				items: (query.filter ?? "").includes(COHORT_VERSION_ID)
					? [recorded.session]
					: [],
				next_cursor: null,
			}),
		},
		"/api/v1/ui/sessions": {
			get: ({ query }) => ({
				items: (query.filter ?? "").includes(COHORT_VERSION_ID)
					? [recorded]
					: (query.filter ?? "").includes(runs[1]!.id)
						? [results[1]!]
						: [results[0]!],
				next_cursor: null,
			}),
		},
		"/api/v1/replays": {
			get: ({ query }) => ({
				items: [
					{
						...stamps,
						id: "0198f2c1-cccc-7f10-9c22-6b1d8e4a5f33",
						job_id: "0198f2c1-dddd-7f10-9c22-6b1d8e4a5f33",
						experiment_run_id: (query.filter ?? "").includes(runs[1]!.id)
							? runs[1]!.id
							: runs[0]!.id,
						baseline_session_id: recorded.session.id,
						result_session_id: (query.filter ?? "").includes(runs[1]!.id)
							? resultIds[1]
							: resultIds[0],
						override: null,
						tool_policy: { default: { type: "passthrough" } },
						evaluators: [],
						evaluate_baselines: false,
						baseline_evaluation_mode: "none",
						status: "completed",
						error: null,
					},
				],
				next_cursor: null,
			}),
		},
		"/api/v1/ui/experiment-runs/{experiment_run_id}/evaluation-aggregates": {
			get: [
				{
					name: "policy_adherence",
					data_type: "bool",
					baseline: { count: 1, mean: 0, min: 0, max: 0 },
					result: { count: 1, mean: 1, min: 1, max: 1 },
					replays: [],
				},
			],
		},
	};
}
