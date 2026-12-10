import { type Page } from "@playwright/test";
import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

test.describe("jobs list filters", () => {
	// The jobs list's filters live in the URL, and its cursor does not. That split
	// is what these cover: the filters have to survive a reload and compose with
	// each other, and the cursor has to die the moment they move.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const RUN_ID = "0198f2c1-7777-7f10-9c22-6b1d8e4a5f77";

	const created = "2026-08-18T09:00:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	function job(id: string, status: "completed" | "failed" = "completed") {
		return {
			...stamps,
			id,
			owner_id: ACCOUNT_ID,
			kind: "replay" as const,
			status,
			cancel_requested_at: null,
			started_at: created,
			ended_at: "2026-08-18T09:01:00",
			error: status === "failed" ? "agent process exited with code 1." : null,
		};
	}

	// Ids are addressed by their last 8 characters, so each of these has to differ
	// there or the assertions stop distinguishing the pages.
	const FLAT_PAGE_ONE = "0198f2c1-0000-7f10-9c22-000000000a01";

	const FLAT_PAGE_TWO = "0198f2c1-0000-7f10-9c22-000000000b02";

	const RUN_JOB = "0198f2c1-0000-7f10-9c22-000000000c03";

	const RUN_PAGE_TWO = "0198f2c1-0000-7f10-9c22-000000000c04";

	/** Types a run id into the toolbar's filter, adding the Experiment run rule first when it is not there. */
	async function filterByRun(page: Page, value: string) {
		await page.getByRole("button", { name: /^Filter(:|$)/ }).click();
		const field = page.getByRole("option", { name: "Experiment run" });
		if (await field.isVisible()) await field.click();
		await page.getByRole("textbox", { name: "Value" }).fill(value);
		await page.keyboard.press("Escape");
	}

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
		"/api/v1/tasks": { get: emptyPage },
		"/api/v1/workers": { get: emptyPage },
	} as const;

	test("a cursor does not outlive the filters it came from", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			// Two pages, so the reader can get onto a cursor in the first place.
			"/api/v1/jobs": {
				get: ({ query }) =>
					query.cursor
						? { items: [job(FLAT_PAGE_TWO)], next_cursor: null }
						: { items: [job(FLAT_PAGE_ONE)], next_cursor: "page-two" },
			},
			// What the real server does: a cursor minted by another query is a 422.
			// If one ever reaches here, the run's jobs come back as nothing.
			"/api/v1/experiment-runs/{experiment_run_id}/jobs": {
				get: ({ query }) => {
					// A cursor this endpoint minted itself is fine; one from elsewhere
					// is what the real server answers with 422.
					if (query.cursor === "run-page-two") {
						return { items: [job(RUN_PAGE_TWO, "failed")], next_cursor: null };
					}
					return query.cursor
						? { status: 422, body: { detail: "Invalid cursor" } }
						: {
								items: [job(RUN_JOB, "failed")],
								next_cursor: "run-page-two",
							};
				},
			},
		});

		await page.goto("/jobs");
		await expect(page.getByRole("link", { name: "0000a01" })).toBeVisible();

		// Onto page two, so a cursor is now held.
		await page.getByRole("button", { name: "Next" }).click();
		await expect(page.getByRole("link", { name: "0000b02" })).toBeVisible();

		// Now narrow to a run. The page-two cursor belongs to the unscoped list and
		// must not travel with it.
		await filterByRun(page, RUN_ID);

		await expect(page).toHaveURL(`/jobs?run=${RUN_ID}`);
		await expect(page.getByRole("link", { name: "0000c03" })).toBeVisible();

		// The render above could be right by luck; this is the part that cannot be.
		const cursored = getRequests(page).filter(
			(request) =>
				request.template ===
					"/api/v1/experiment-runs/{experiment_run_id}/jobs" &&
				request.query.cursor !== undefined
		);
		expect(cursored).toEqual([]);

		// And the other direction. The flat list does not swallow anything, so a
		// cursor surviving this way would put an error screen up rather than go
		// quiet — page onto one, then drop the scope.
		await page.getByRole("button", { name: "Next" }).click();
		await expect(page.getByRole("link", { name: "0000c04" })).toBeVisible();

		await filterByRun(page, "");

		await expect(page).toHaveURL("/jobs");
		await expect(page.getByRole("link", { name: "0000a01" })).toBeVisible();
		expect(
			getRequests(page).filter(
				(request) =>
					request.template === "/api/v1/jobs" &&
					request.query.cursor !== undefined
			).length
		).toBeLessThanOrEqual(1); // only the deliberate Next on the flat list
	});

	test("both filters are addressable and compose", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/experiment-runs/{experiment_run_id}/jobs": {
				get: { items: [job(RUN_JOB, "failed")], next_cursor: null },
			},
		});

		// A deep link arrives with both applied — the thing local state could not do.
		await page.goto(`/jobs?run=${RUN_ID}&status=failed`);
		await page.getByRole("button", { name: /^Filter(:|$)/ }).click();
		await expect(page.getByRole("textbox", { name: "Value" })).toHaveValue(
			RUN_ID
		);
		await expect(page.getByRole("combobox", { name: "Value" })).toContainText(
			"Failed"
		);

		// Changing one leaves the other standing, and the URL keeps both.
		await page.getByRole("combobox", { name: "Value" }).click();
		await page.getByRole("option", { name: "Completed" }).click();

		await expect(page).toHaveURL(`/jobs?run=${RUN_ID}&status=completed`);
		await expect(page.getByRole("textbox", { name: "Value" })).toHaveValue(
			RUN_ID
		);
	});

	test("a row's status narrows the list to it", async ({ page, mockApi }) => {
		await mockApi({
			...baseMocks,
			"/api/v1/jobs": {
				get: { items: [job(FLAT_PAGE_ONE, "failed")], next_cursor: null },
			},
			"/api/v1/experiment-runs/{experiment_run_id}/jobs": { get: emptyPage },
		});

		await page.goto("/jobs");
		await page.getByRole("button", { name: "Failed" }).click();

		await expect(page).toHaveURL("/jobs?status=failed");
	});

	test("a run id cleared before it is sent never reaches the URL", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/jobs": {
				get: { items: [job(FLAT_PAGE_ONE)], next_cursor: null },
			},
			"/api/v1/experiment-runs/{experiment_run_id}/jobs": { get: emptyPage },
		});

		await page.goto("/jobs");
		await expect(page.getByRole("link", { name: "0000a01" })).toBeVisible();

		// Typed and cleared inside the debounce: the held id has to be dropped.
		await page.getByRole("button", { name: /^Filter(:|$)/ }).click();
		await page.getByRole("option", { name: "Experiment run" }).click();
		const value = page.getByRole("textbox", { name: "Value" });
		await value.fill(RUN_ID);
		await value.fill("");
		await page.waitForTimeout(800);

		await expect(page).toHaveURL("/jobs");
		expect(
			getRequests(page).filter(
				(request) =>
					request.template ===
					"/api/v1/experiment-runs/{experiment_run_id}/jobs"
			)
		).toEqual([]);
	});
});

test.describe("job detail tasks", () => {
	// A job reports one status and one error, so its page cannot say which work ran
	// or how much of it survived. Its tasks can — this covers that they are listed
	// for that job alone, and that the list pages.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const JOB_ID = "0198f2c1-8888-7f10-9c22-6b1d8e4a5f33";

	// The job id already ends in 8e4a5f33 and the breadcrumb says so, so the
	// session has to end elsewhere for a row's link to be addressable.
	const SESSION_ID = "0198f2c1-bbbb-7f10-9c22-0000000055d1";

	// Ids read as their last 8 characters, so these have to differ there.
	const AGENT_TASK_ID = "0198f2c1-0000-7f10-9c22-000000000a01";

	const EVALUATOR_TASK_ID = "0198f2c1-0000-7f10-9c22-000000000b02";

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
		"/api/v1/workers": { get: emptyPage },
		"/api/v1/jobs/{job_id}": {
			get: {
				...stamps,
				id: JOB_ID,
				owner_id: ACCOUNT_ID,
				kind: "replay" as const,
				status: "completed" as const,
				cancel_requested_at: null,
				started_at: created,
				ended_at: "2026-08-18T09:01:00",
				error: null,
			},
		},
	} as const;

	function task(
		id: string,
		overrides: {
			kind?: "agent" | "evaluator" | "importer";
			status?: "completed" | "failed" | "running";
			input_session_id?: string | null;
			error?: string | null;
		} = {}
	) {
		return {
			...stamps,
			id,
			job_id: JOB_ID,
			kind: overrides.kind ?? "agent",
			status: overrides.status ?? "completed",
			on_failure: "abort" as const,
			attempt: 1,
			labels: {},
			agent_version_id: null,
			plugin_version_id: null,
			agent_id: null,
			input_session_id: overrides.input_session_id ?? null,
			result_session_id: null,
			worker_id: null,
			claimed_at: created,
			heartbeat_at: null,
			cancel_requested_at: null,
			started_at: created,
			ended_at: overrides.status === "running" ? null : "2026-08-18T09:00:30",
			error: overrides.error ?? null,
			result: null,
		};
	}

	test("a job's page lists the tasks it is made of", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/tasks": {
				get: ({ query }) =>
					query.cursor
						? {
								items: [
									task(EVALUATOR_TASK_ID, {
										kind: "evaluator",
										status: "failed",
										error: "Evaluator raised ValueError.",
									}),
								],
								next_cursor: null,
							}
						: {
								items: [task(AGENT_TASK_ID, { input_session_id: SESSION_ID })],
								next_cursor: "page-two",
							},
			},
		});

		await page.goto(`/jobs/${JOB_ID}`);

		await expect(page.getByRole("heading", { name: "Tasks" })).toBeVisible();
		await expect(page.getByText("Agent")).toBeVisible();
		// The session the task ran against is reachable from its row.
		await expect(
			page.getByRole("cell").getByRole("link", { name: "000055d1" })
		).toHaveAttribute("href", `/sessions/${SESSION_ID}`);
		// The page is the job, so the table does not repeat its id per row.
		await expect(page.getByRole("columnheader", { name: "Job" })).toHaveCount(
			0
		);

		// Only this job's tasks are asked for.
		const taskRequests = getRequests(page).filter(
			(request) => request.template === "/api/v1/tasks"
		);
		expect(taskRequests.length).toBeGreaterThan(0);
		for (const request of taskRequests) {
			expect(request.query.filter).toContain(JOB_ID);
		}

		await page.getByRole("button", { name: "Next" }).click();
		await expect(page.getByText("Evaluator raised ValueError.")).toBeVisible();

		// A row opens its task beside the page, on its error; Esc closes it.
		await page
			.getByRole("button", { name: "Evaluator task, attempt 1" })
			.click();
		const panel = page.getByRole("complementary", { name: "Evaluator task" });
		await expect(panel.getByRole("tab", { name: "Error" })).toHaveAttribute(
			"aria-selected",
			"true"
		);
		await expect(panel.getByText("Evaluator raised ValueError.")).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(panel).toHaveCount(0);
	});

	test("a job with no tasks says so instead of showing an empty table", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/tasks": { get: emptyPage },
		});

		await page.goto(`/jobs/${JOB_ID}`);

		await expect(page.getByText("This job has no tasks yet.")).toBeVisible();
	});

	test("an open task follows the task as it changes", async ({
		page,
		mockApi,
	}) => {
		const running = task(AGENT_TASK_ID, { status: "running" });
		const failed = task(AGENT_TASK_ID, {
			status: "failed",
			error: "Agent raised TimeoutError.",
		});
		let detailCalls = 0;
		await mockApi({
			...baseMocks,
			"/api/v1/tasks": { get: { items: [running], next_cursor: null } },
			// Running when the panel opens, failed on the next poll.
			"/api/v1/tasks/{task_id}": {
				get: () => (detailCalls++ === 0 ? running : failed),
			},
		});

		await page.goto(`/jobs/${JOB_ID}`);
		await page.getByRole("button", { name: "Agent task, attempt 1" }).click();
		const panel = page.getByRole("complementary", { name: "Agent task" });
		await expect(panel.getByRole("tab", { name: "Overview" })).toHaveAttribute(
			"aria-selected",
			"true"
		);
		await expect(panel.getByText("Running")).toBeVisible();

		await expect(panel.getByText("Failed")).toBeVisible({ timeout: 10_000 });
		await panel.getByRole("tab", { name: "Error" }).click();
		await expect(
			panel.getByRole("tabpanel").getByText("Agent raised TimeoutError.")
		).toBeVisible();
	});

	test("a running job's header carries its status, Refresh and Cancel", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/jobs/{job_id}": {
				get: {
					...baseMocks["/api/v1/jobs/{job_id}"].get,
					status: "running" as const,
					ended_at: null,
				},
			},
			"/api/v1/tasks": { get: emptyPage },
		});

		await page.goto(`/jobs/${JOB_ID}`);

		await expect(page.getByText("Running", { exact: true })).toBeVisible();
		await expect(page.getByRole("button", { name: "Refresh" })).toBeVisible();
		await page.getByRole("button", { name: /^Actions for job/ }).click();
		await expect(
			page.getByRole("menuitem", { name: "Cancel job" })
		).toBeVisible();
	});
});

test.describe("failed run job link", () => {
	// A failed run's own error says that it failed, rarely what broke. What broke is
	// in the jobs behind its replays — so this checks the run links to that set,
	// that the jobs page narrows to it, and that a row opens the job's own page.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const AGENT_ID = "0198f2c1-1111-7f10-9c22-6b1d8e4a5f33";

	const VERSION_ID = "0198f2c1-2222-7f10-9c22-6b1d8e4a5f33";

	const COHORT_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f33";

	const COHORT_VERSION_ID = "0198f2c1-5555-7f10-9c22-6b1d8e4a5f33";

	const EXPERIMENT_ID = "0198f2c1-6666-7f10-9c22-6b1d8e4a5f33";

	const RUN_ID = "0198f2c1-7777-7f10-9c22-6b1d8e4a5f77";

	const REPLAY_ID = "0198f2c1-cccc-7f10-9c22-6b1d8e4a5f33";

	const JOB_ID = "0198f2c1-8888-7f10-9c22-6b1d8e4a5f33";

	const BASELINE_SESSION_ID = "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f33";

	const created = "2026-08-18T09:00:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	const JOB_ERROR = [
		"Agent process exited with code 1.",
		"Traceback (most recent call last):",
		'  File "<frozen runpy>", line 198, in _run_module_as_main',
	].join("\n");

	test("a failed run links to the jobs its replays died in", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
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
					override: null,
					tool_policy: { default: { type: "passthrough" } },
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
							status: "failed",
							cohort_version_id: COHORT_VERSION_ID,
							agent_version_id: VERSION_ID,
							evaluate_baselines: false,
							baseline_evaluation_mode: "none",
							started_at: created,
							ended_at: "2026-08-18T09:01:00",
							error: "The run stopped after every replay failed.",
							progress: {
								pending: 0,
								evaluating: 0,
								completed: 0,
								failed: 1,
								canceled: 0,
								total: 1,
							},
						},
					],
				},
			},
			// The replay carries the job, which is how the run knows where to link.
			"/api/v1/replays": {
				get: {
					next_cursor: null,
					items: [
						{
							...stamps,
							id: REPLAY_ID,
							job_id: JOB_ID,
							experiment_run_id: RUN_ID,
							baseline_session_id: BASELINE_SESSION_ID,
							result_session_id: null,
							override: null,
							tool_policy: { default: { type: "passthrough" } },
							evaluators: [],
							evaluate_baselines: false,
							baseline_evaluation_mode: "none",
							status: "failed",
							error: JOB_ERROR,
						},
					],
				},
			},
			// The job page's subject, fetched by id.
			"/api/v1/jobs/{job_id}": {
				get: {
					...stamps,
					id: JOB_ID,
					owner_id: ACCOUNT_ID,
					kind: "replay",
					status: "failed",
					cancel_requested_at: null,
					started_at: created,
					ended_at: "2026-08-18T09:01:00",
					error: JOB_ERROR,
				},
			},
			// The run-scoped list the link lands on.
			"/api/v1/experiment-runs/{experiment_run_id}/jobs": {
				get: {
					next_cursor: null,
					items: [
						{
							...stamps,
							id: JOB_ID,
							owner_id: ACCOUNT_ID,
							kind: "replay",
							status: "failed",
							cancel_requested_at: null,
							started_at: created,
							ended_at: "2026-08-18T09:01:00",
							error: JOB_ERROR,
						},
					],
				},
			},
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/tasks": { get: emptyPage },
			"/api/v1/workers": { get: emptyPage },
			"/api/v1/ui/experiment-runs/{experiment_run_id}/evaluation-aggregates": {
				get: [],
			},
			"/api/v1/ui/sessions": { get: emptyPage },
			"/api/v1/evaluators": { get: emptyPage },
			"/api/v1/sessions": { get: emptyPage },
			"/api/v1/evaluations": { get: emptyPage },
			"/api/v1/accounts": { get: emptyPage },
		});

		await page.goto(`/experiments/${EXPERIMENT_ID}?run=3`);
		await expect(
			page.getByRole("combobox", { name: "Selected run" })
		).toBeVisible();

		await page.getByRole("link", { name: "View jobs" }).click();

		// The jobs page, narrowed to this run and saying so in its filter.
		await expect(page).toHaveURL(`/jobs?run=${RUN_ID}`);
		await expect(
			page.getByRole("button", { name: /^Filter: Experiment run is/ })
		).toBeVisible();

		// And a row still opens the job's own page, with its failure unfolded.
		// Past the leading status mark filter in the identity cell.
		await page
			.getByRole("link", { name: "8e4a5f33" })
			.click({ position: { x: 80, y: 24 } });
		await expect(page).toHaveURL(`/jobs/${JOB_ID}`);
		await expect(
			page.getByText('File "<frozen runpy>", line 198, in _run_module_as_main')
		).toBeVisible();
	});

	// A run id is typed by hand and nothing checks it first, so it reaches the API
	// wrong: partial while it is still being typed (422), or whole but naming no run
	// (404). Both have to read as an empty list — the toolbar is the only place to
	// correct the id, so it has to survive.
	test("a run id that names nothing shows no results, not an error", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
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
			"/api/v1/experiment-runs/{experiment_run_id}/jobs": {
				get: {
					status: 404,
					body: { detail: "Experiment run was not found" },
				},
			},
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/accounts": { get: emptyPage },
		});

		await page.goto(`/jobs?run=${RUN_ID}`);

		// Not the error screen: the toolbar is still there and still holds the id,
		// so it can be fixed in place.
		await expect(
			page.getByText(
				"This experiment run has no matching jobs, or no run has this id."
			)
		).toBeVisible();
		await page.getByRole("button", { name: /^Filter(:|$)/ }).click();
		await expect(page.getByRole("textbox", { name: "Value" })).toHaveValue(
			RUN_ID
		);
	});
});
