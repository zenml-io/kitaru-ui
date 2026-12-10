import { expect, test } from "../fixtures/test";
import type { Mocks } from "../helpers/mock-api";

// A score names its evaluator but does not carry its id, so the row can only
// reach the code behind it by matching that name against the evaluator list.

const SESSION_ID = "0198f2c1-4a3b-7f10-9c22-6b1d8e4a5f33";
const AGENT_ID = "0198f2c1-1111-7f10-9c22-6b1d8e4a5f33";
const VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f33";
const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const EVALUATOR_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f33";

const created = "2026-08-18T09:00:00";
const stamps = { created, updated: created };
const emptyPage = { items: [], total: 0, next_cursor: null };

function evaluation(name: string, evaluatorName: string | null) {
	return {
		...stamps,
		id: `0198f2c1-5555-7f10-9c22-${name.padEnd(12, "0").slice(0, 12)}`,
		owner_id: ACCOUNT_ID,
		session_id: SESSION_ID,
		task_id: null,
		evaluator_version_id: null,
		evaluator_name: evaluatorName,
		evaluator_version: 2,
		name,
		data_type: "bool" as const,
		score: true,
		value: null,
		passed: true,
		explanation: null,
	};
}

const mocks = {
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
	"/api/v1/sessions/{session_id}": {
		get: {
			...stamps,
			id: SESSION_ID,
			owner_id: ACCOUNT_ID,
			number: 42,
			name: "refund for a closed order",
			agent_id: AGENT_ID,
			agent_version_id: VERSION_ID,
			task_id: null,
			origin: "recorded",
			status: "completed",
			inputs: {},
			outputs: {},
			error: null,
			started_at: created,
			ended_at: "2026-08-18T09:00:12",
			external_id: null,
			imported_from: null,
			framework: "pydantic_ai",
			cost: "0.0412",
			tokens: {
				input_tokens: 8213,
				output_tokens: 964,
				cached_input_tokens: null,
				reasoning_tokens: null,
			},
			llm_call_count: 4,
			tool_call_count: 7,
			metadata: {},
		},
	},
	"/api/v1/sessions/{session_id}/nodes": { get: emptyPage },
	"/api/v1/annotations": { get: emptyPage },
	"/api/v1/replays": { get: emptyPage },
	"/api/v1/accounts": { get: emptyPage },
	"/api/v1/evaluations": {
		get: {
			next_cursor: null,
			items: [
				evaluation("policy_cited", "refund-policy-check"),
				// A score whose evaluator is no longer registered stays plain
				// text rather than pointing at a page that cannot resolve.
				evaluation("tone_ok", "retired-scorer"),
			],
		},
	},
	"/api/v1/evaluators": {
		get: {
			next_cursor: null,
			items: [
				{
					...stamps,
					id: EVALUATOR_ID,
					owner_id: ACCOUNT_ID,
					agent_id: null,
					name: "refund-policy-check",
					description: null,
					provider: null,
					connection_schema: null,
					latest_version: 2,
					logo_url: null,
					metadata: {},
				},
			],
		},
	},
	"/api/v1/evaluators/{evaluator_id}": {
		get: {
			...stamps,
			id: EVALUATOR_ID,
			owner_id: ACCOUNT_ID,
			agent_id: null,
			name: "refund-policy-check",
			description: "Did the answer cite the refund window?",
			provider: null,
			connection_schema: null,
			latest_version: 2,
			logo_url: null,
			metadata: {},
		},
	},
	"/api/v1/evaluators/{evaluator_id}/versions": { get: emptyPage },
	"/api/v1/agents/{agent_id}": {
		get: {
			...stamps,
			id: AGENT_ID,
			owner_id: ACCOUNT_ID,
			name: "returns-resolver",
			description: null,
			latest_version: 3,
		},
	},
	"/api/v1/agents/{agent_id}/versions": {
		get: {
			next_cursor: null,
			items: [
				{
					...stamps,
					id: VERSION_ID,
					owner_id: ACCOUNT_ID,
					agent_id: AGENT_ID,
					version: 3,
					display_version: null,
					description: null,
					run_spec: null,
					capabilities: { tools: [], mcp_servers: [], skills: [] },
				},
			],
		},
	},
} satisfies Mocks;

test("An evaluation links to the evaluator that produced it", async ({
	page,
	mockApi,
}) => {
	await mockApi(mocks);
	await page.goto(`/sessions/${SESSION_ID}`);
	await page.getByRole("tab", { name: "Evaluations" }).click();

	const link = page.getByRole("link", { name: "refund-policy-check" });
	await expect(link).toHaveAttribute("href", `/evaluators/${EVALUATOR_ID}`);
	await expect(page.getByRole("link", { name: "retired-scorer" })).toHaveCount(
		0
	);

	await link.click();
	await expect(page).toHaveURL(`/evaluators/${EVALUATOR_ID}`);
});

test("A verdict in the session sidebar links to its evaluator", async ({
	page,
	mockApi,
}) => {
	await mockApi(mocks);

	await page.goto(`/sessions/${SESSION_ID}`);

	const link = page.getByRole("link", { name: "policy_cited" });
	await expect(link).toHaveAttribute("href", `/evaluators/${EVALUATOR_ID}`);
	await expect(page.getByText("tone_ok")).toBeVisible();
	await expect(page.getByRole("link", { name: "tone_ok" })).toHaveCount(0);
});

test("The sidebar keeps its verdicts when the evaluator list fails", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...mocks,
		"/api/v1/evaluators": { get: { status: 500 } },
	});

	await page.goto(`/sessions/${SESSION_ID}`);

	await expect(page.getByText("policy_cited")).toBeVisible();
	await expect(page.getByRole("link", { name: "policy_cited" })).toHaveCount(0);
});
