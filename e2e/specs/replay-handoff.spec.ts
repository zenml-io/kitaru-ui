import { expect, test } from "../fixtures/test";

// Replay does not queue anything any more. It hands the session's ids to a
// coding agent, so what this checks is that the ids survive the trip to the
// clipboard — the prompt is useless to the skill without them.

const SESSION_ID = "0198f2c1-4a3b-7f10-9c22-6b1d8e4a5f33";
const AGENT_ID = "0198f2c1-1111-7f10-9c22-6b1d8e4a5f33";
const VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f33";
const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

const created = "2026-08-18T09:00:00";
const stamps = { created, updated: created };
const emptyPage = { items: [], total: 0, next_cursor: null };

test("Replay hands the session's ids to a coding agent", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/info": { get: { version: "0.0.0", auth_scheme: "none" } },
		"/api/v1/accounts/me": {
			get: {
				created,
				updated: created,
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
		"/api/v1/evaluations": { get: emptyPage },
		"/api/v1/replays": { get: emptyPage },
		"/api/v1/accounts": { get: emptyPage },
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
	});

	await page.goto(`/sessions/${SESSION_ID}`);
	await page.getByRole("button", { name: "Replay" }).click();

	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toContain(`(id ${SESSION_ID})`);
	const clipboard = await page.evaluate(() => navigator.clipboard.readText());
	expect(clipboard).toContain(`agent-version id ${VERSION_ID}`);
	// Nothing runs unattended: an omitted tool policy resolves to live
	// passthrough, so the prompt has to withhold approval.
	expect(clipboard).toContain("wait for my approval");
	expect(clipboard).toContain(
		"Use the `kitaru-replay-experiment` skill to help me work out a useful replay"
	);
});
