import { expect, test } from "../fixtures/test";
import type { components } from "@zenml/shared-kitaru/api/openapi";
import type { CapturedRequest, Mocks } from "../helpers/mock-api";

// A run's whole point is that something about the agent is different. Nothing on
// the run screen used to say what, so this checks the band names the fields that
// moved, and that a cohort whose recordings name no agent version says so rather
// than drawing a diff against nothing.

const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const AGENT_ID = "0198f2c1-1111-7f10-9c22-6b1d8e4a5f33";
const BASELINE_VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f01";
const RUN_VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f02";
const OTHER_BASELINE_VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f03";
const COHORT_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f33";
const COHORT_VERSION_ID = "0198f2c1-5555-7f10-9c22-6b1d8e4a5f33";
const EXPERIMENT_ID = "0198f2c1-6666-7f10-9c22-6b1d8e4a5f33";
const RUN_ID = "0198f2c1-7777-7f10-9c22-6b1d8e4a5f77";
const BASELINE_SESSION_ID = "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f33";

const created = "2026-08-18T09:00:00";
const stamps = { created, updated: created };
const emptyPage = { items: [], next_cursor: null };

type AgentVersionResponse = components["schemas"]["AgentVersionResponse"];

function agentVersion(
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
function baselineSession(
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
 * The Overview tab reads cohort recordings from `/api/v1/sessions` without
 * evaluations, and the Sessions tab / evaluation drawer reads them from
 * `/api/v1/ui/sessions` with evaluations.
 */
function cohortScopedSessions(...agentVersionIds: (string | null)[]) {
	return (req: CapturedRequest) =>
		(req.query.filter ?? "").includes(COHORT_VERSION_ID)
			? { next_cursor: null, items: agentVersionIds.map(baselineSession) }
			: { next_cursor: null, items: [] };
}

function cohortScopedPlainSessions(...agentVersionIds: (string | null)[]) {
	return (req: CapturedRequest) =>
		(req.query.filter ?? "").includes(COHORT_VERSION_ID)
			? {
					next_cursor: null,
					items: agentVersionIds.map(
						(versionId, index) => baselineSession(versionId, index).session
					),
				}
			: { next_cursor: null, items: [] };
}

function baseMocks(agentVersions: AgentVersionResponse[]): Mocks {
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

test("the band names what moved between the recordings and the run", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...baseMocks([
			agentVersion(BASELINE_VERSION_ID, 1, {
				run_spec: {
					command: "python agent.py --model sonnet",
					env: { MODE: "dev" },
					secret_ids: [],
					timeout_seconds: 3600,
				},
				capabilities: {
					tools: ["lookup_order", "issue_refund"],
					mcp_servers: [],
					skills: [],
				},
			}),
			agentVersion(RUN_VERSION_ID, 2, {
				run_spec: {
					command: "python agent.py --model haiku",
					env: { MODE: "prod" },
					secret_ids: [],
					timeout_seconds: 3600,
				},
				capabilities: {
					tools: ["lookup_order", "escalate"],
					mcp_servers: [],
					skills: [],
				},
			}),
		]),
		"/api/v1/sessions": { get: cohortScopedPlainSessions(BASELINE_VERSION_ID) },
		"/api/v1/ui/sessions": { get: cohortScopedSessions(BASELINE_VERSION_ID) },
	});

	await page.goto(`/experiments/${EXPERIMENT_ID}?run=3`);
	await expect(
		page.getByRole("combobox", { name: "Selected run" })
	).toBeVisible();

	// Run timings live in the strip above, not in a card.
	await expect(page.getByText("Duration")).toBeVisible();
	await expect(page.getByText("1m", { exact: true })).toBeVisible();
	await expect(page.getByText("Finished")).toBeVisible();

	// Collapsed by default, so the header line has to carry the verdict on its
	// own: command, env and tools moved.
	await expect(page.getByText("Agent diff")).toBeVisible();
	await expect(page.getByText("3 fields changed")).toBeVisible();
	await expect(page.getByRole("table")).toHaveCount(0);
	await page.getByText("Agent diff").click();

	// A cohort that agrees on one version says nothing: the column heading
	// already names it.
	await expect(
		page.getByText("Every recording in this cohort version ran on v1.")
	).toBeHidden();

	// The two versions head the columns, and the fields that moved are shown.
	const versions = page.getByRole("table").first();
	await expect(
		versions.getByRole("columnheader", { name: "v1 Baseline" })
	).toBeVisible();
	await expect(
		versions.getByRole("columnheader", { name: "v2 This run" })
	).toBeVisible();
	await expect(
		versions.getByText("python agent.py --model haiku")
	).toBeVisible();
	await expect(versions.getByText("MODE=prod")).toBeVisible();
	await expect(versions.getByText("escalate")).toBeVisible();
	// Both marks: the command moved, and the tooltip names both sides.
	await expect(
		versions.getByLabel(
			"python agent.py --model sonnet → python agent.py --model haiku"
		)
	).toBeVisible();

	// The experiment's own config is a second card, not a lane of blanks in the
	// diff: none of it has a baseline to sit beside.
	await expect(page.getByText("Experiment configuration")).toBeVisible();
	await page.getByText("Experiment configuration").click();

	// Two labelled groups, so neither kind of fact stands unexplained.
	await expect(
		page.getByRole("heading", { name: "Model and prompts" })
	).toBeVisible();
	await expect(
		page.getByRole("heading", { name: "Tool policy" })
	).toBeVisible();
	await expect(page.getByText("claude-haiku-4-5")).toBeVisible();
	await expect(
		page.getByText("Inherited from the agent").first()
	).toBeVisible();
	await expect(page.getByText("Overridden").first()).toBeVisible();

	// The policy is spelled out rather than summarised: the default's kind and
	// what it means, then each named tool under its own heading.
	await expect(
		page.getByText("Calls answered from recorded ones")
	).toBeVisible();
	await expect(page.getByText("The baseline session")).toBeVisible();
	await expect(page.getByText("Per-tool overrides")).toBeVisible();
	await expect(
		page.getByText("lookup_order", { exact: true }).last()
	).toBeVisible();
	await expect(
		page.getByText(
			"Calls run against the live tool, not recorded or fixed results"
		)
	).toBeVisible();
});

test("a mixed cohort scopes the rows, and the picker reaches the other version", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...baseMocks([
			agentVersion(BASELINE_VERSION_ID, 1, {
				run_spec: { command: "python agent.py --model sonnet" },
			}),
			agentVersion(RUN_VERSION_ID, 2, {
				run_spec: { command: "python agent.py --model haiku" },
			}),
			agentVersion(OTHER_BASELINE_VERSION_ID, 3, {
				display_version: "spike",
				run_spec: { command: "python agent.py --model opus" },
			}),
		]),
		// Two on v1, one on the spike — so v1 is the default and the rows must
		// say they speak for two of the three.
		"/api/v1/sessions": {
			get: cohortScopedPlainSessions(
				BASELINE_VERSION_ID,
				BASELINE_VERSION_ID,
				OTHER_BASELINE_VERSION_ID
			),
		},
		"/api/v1/ui/sessions": {
			get: cohortScopedSessions(
				BASELINE_VERSION_ID,
				BASELINE_VERSION_ID,
				OTHER_BASELINE_VERSION_ID
			),
		},
	});

	await page.goto(`/experiments/${EXPERIMENT_ID}?run=3`);
	await expect(
		page.getByRole("combobox", { name: "Selected run" })
	).toBeVisible();

	// The picker lives inside the collapse, so open the card to reach it.
	await page.getByText("Agent diff").click();

	const picker = page.getByLabel("Baseline agent version");
	await expect(picker).toHaveText("v1 · 2 recordings");
	await expect(
		page.getByText(
			"2 of 3 recordings ran on v1, and the rows below speak for those 2."
		)
	).toBeVisible();
	await expect(
		page.getByRole("table").first().getByText("python agent.py --model sonnet")
	).toBeVisible();

	// Picking the minority version re-heads the column and re-scopes the claim.
	await picker.click();
	await page.getByRole("option", { name: "spike · 1 recording" }).click();

	await expect(picker).toHaveText("spike · 1 recording");
	await expect(
		page.getByText(
			"1 of 3 recordings ran on spike, and the rows below speak for that one."
		)
	).toBeVisible();

	const versions = page.getByRole("table").first();
	await expect(
		versions.getByRole("columnheader", { name: "spike Baseline" })
	).toBeVisible();
	await expect(
		versions.getByText("python agent.py --model opus")
	).toBeVisible();
});

test("recordings that name no agent version say so instead of diffing", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...baseMocks([agentVersion(RUN_VERSION_ID, 2)]),
		"/api/v1/sessions": { get: cohortScopedPlainSessions(null) },
		"/api/v1/ui/sessions": { get: cohortScopedSessions(null) },
	});

	await page.goto(`/experiments/${EXPERIMENT_ID}?run=3`);
	await expect(
		page.getByRole("combobox", { name: "Selected run" })
	).toBeVisible();

	// Nothing to diff, and the card says which side is missing rather than
	// claiming the agent went unchanged.
	await expect(page.getByText("No baseline version to compare")).toBeVisible();
	await page.getByText("Agent diff").click();
	await expect(
		page.getByText(
			"The cohort's recordings name no agent version, so there is nothing to diff against. This run replayed with v2."
		)
	).toBeVisible();

	// The configuration card stands on its own — it never needed a baseline.
	await page.getByText("Experiment configuration").click();
	await expect(page.getByText("claude-haiku-4-5")).toBeVisible();
});
