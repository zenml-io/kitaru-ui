import { expect, test } from "../fixtures/test";

// The workers list and a worker's page: a row opens its worker, an empty
// workspace says how to start one, and the page shows the worker's facts and
// the tasks it claimed, each linked to its job.

const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const WORKER_ID = "0198f2c1-7777-7f10-9c22-00000000a7e1";
const JOB_ID = "0198f2c1-8888-7f10-9c22-00000000b0b1";
const TASK_ID = "0198f2c1-0000-7f10-9c22-000000000a01";

const created = "2026-08-18T09:00:00";
const stamps = { created, updated: created };
const emptyPage = { items: [], next_cursor: null };

const baseMocks = {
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
	"/api/v1/accounts": { get: emptyPage },
	"/api/v1/jobs": { get: emptyPage },
} as const;

const worker = {
	...stamps,
	id: WORKER_ID,
	owner_id: ACCOUNT_ID,
	name: "replay-pool-1",
	live: true,
	last_seen_at: created,
	scope: {
		claims: [{ kind: "agent" as const }, { kind: "evaluator" as const }],
		selectors: [{ key: "region", values: ["eu-west-1"] }],
		job_id: null,
	},
	runtime: {
		platform: "linux",
		hostname: "ip-10-0-4-21.ec2.internal",
		os: "Linux",
		arch: "x86_64",
		python_version: "3.12.4",
		kitaru_version: "0.14.2",
	},
	metadata: { pool: "replay" },
};

const task = {
	...stamps,
	id: TASK_ID,
	job_id: JOB_ID,
	kind: "agent" as const,
	status: "completed" as const,
	on_failure: "abort" as const,
	attempt: 1,
	labels: {},
	agent_version_id: null,
	plugin_version_id: null,
	agent_id: null,
	input_session_id: null,
	result_session_id: null,
	worker_id: WORKER_ID,
	claimed_at: created,
	heartbeat_at: null,
	cancel_requested_at: null,
	started_at: created,
	ended_at: "2026-08-18T09:00:30",
	error: null,
	result: null,
};

test("the list links each worker to its page", async ({ page, mockApi }) => {
	await mockApi({
		...baseMocks,
		"/api/v1/workers": { get: { items: [worker], next_cursor: null } },
	});

	await page.goto("/workers");

	await expect(page.getByText("replay-pool-1", { exact: true })).toBeVisible();
	await expect(page.getByText("Active")).toBeVisible();
	await expect(
		page.getByRole("link", { name: "Open worker replay-pool-1" })
	).toHaveAttribute("href", `/workers/${WORKER_ID}`);
});

test("an empty workspace says how to start a worker", async ({
	page,
	mockApi,
}) => {
	await mockApi({ ...baseMocks, "/api/v1/workers": { get: emptyPage } });

	await page.goto("/workers");

	await expect(page.getByText("No workers registered yet")).toBeVisible();
	await expect(page.getByText("kitaru worker start")).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Copy command" })
	).toBeVisible();
});

test("a worker's page shows its facts and the tasks it claimed", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...baseMocks,
		"/api/v1/workers": { get: { items: [worker], next_cursor: null } },
		"/api/v1/workers/{worker_id}": { get: worker },
		"/api/v1/tasks": { get: { items: [task], next_cursor: null } },
	});

	await page.goto(`/workers/${WORKER_ID}`);

	// The status the page publishes sits after the crumb in the host header.
	await expect(page.getByText("Active")).toBeVisible();
	await expect(page.getByText("ip-10-0-4-21.ec2.internal")).toBeVisible();
	await expect(page.getByText("Linux / x86_64 · Python 3.12.4")).toBeVisible();
	await expect(page.getByText("region in [eu-west-1]")).toBeVisible();
	await expect(page.getByText('"pool": "replay"')).toBeVisible();

	await expect(page.getByRole("heading", { name: "Tasks" })).toBeVisible();
	await expect(page.getByRole("link", { name: "0000b0b1" })).toHaveAttribute(
		"href",
		`/jobs/${JOB_ID}`
	);
});
