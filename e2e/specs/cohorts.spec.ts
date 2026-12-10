import { expect, test } from "../fixtures/test";
import { getRequests, type Mocks } from "../helpers/mock-api";
import { type components } from "@zenml/shared-kitaru/api/openapi";
import {
	ACCOUNT_ID,
	AGENT_ID,
	agentVersion,
	baseMocks,
	baselineSession,
	BASELINE_VERSION_ID,
	COHORT_ID,
	COHORT_VERSION_ID,
	emptyPage,
	experiment,
	RUN_VERSION_ID,
	runs,
	stamps,
} from "../helpers/experiments";

test.describe("cohorts list", () => {
	// An agent's Cohorts tab: rows that open the cohort, the toolbar's New cohort
	// prompt handoff, cursor paging, and the empty tab with New cohort beside the
	// agent's tabs.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const AGENT_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f44";

	const REFUNDS_ID = "0198f2c1-6666-7f10-9c22-6b1d8e4a5f01";

	const DRAFT_ID = "0198f2c1-7777-7f10-9c22-6b1d8e4a5f02";

	const LATER_ID = "0198f2c1-8888-7f10-9c22-6b1d8e4a5f03";

	const created = "2026-08-18T09:00:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	function cohort(id: string, name: string, latestVersion: number) {
		return {
			...stamps,
			id,
			owner_id: ACCOUNT_ID,
			agent_id: AGENT_ID,
			name,
			description: null,
			metadata: {},
			latest_version: latestVersion,
		};
	}

	const refunds = cohort(REFUNDS_ID, "Refund regressions", 2);

	const draft = cohort(DRAFT_ID, "Draft cohort", 0);

	const later = cohort(LATER_ID, "Later cohort", 1);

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
		"/api/v1/agents/{agent_id}": {
			get: {
				...stamps,
				id: AGENT_ID,
				owner_id: ACCOUNT_ID,
				name: "weather-agent",
				description: null,
				latest_version: 1,
			},
		},
		"/api/v1/agents/{agent_id}/versions": { get: emptyPage },
		"/api/v1/evaluators": { get: emptyPage },
		"/api/v1/experiments": { get: emptyPage },
		"/api/v1/workers": { get: emptyPage },
		"/api/v1/tasks": { get: emptyPage },
	} as const;

	const cohortsUrl = `/agents/${AGENT_ID}/cohorts`;

	test("rows open the cohort and show its version", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/cohorts": {
				get: { items: [refunds, draft], next_cursor: null },
			},
		});

		await page.goto(cohortsUrl);

		await expect(
			page.getByRole("link", { name: "Open cohort Refund regressions" })
		).toHaveAttribute(
			"href",
			`/agents/${AGENT_ID}/cohorts/${REFUNDS_ID}/sessions`
		);
		const refundsRow = page
			.getByRole("row")
			.filter({ hasText: "Refund regressions" });
		await expect(refundsRow.getByText("v2")).toBeVisible();
		await expect(refundsRow.getByText("8e4a5f01")).toBeVisible();
		// A cohort with no version yet has none to name.
		const draftRow = page.getByRole("row").filter({ hasText: "Draft cohort" });
		await expect(draftRow.getByText("—")).toBeVisible();

		// The list has one view and nothing to filter; New cohort is the toolbar's.
		await expect(page.getByText("All cohorts")).toBeVisible();
		await expect(page.getByRole("button", { name: "Filter" })).toHaveCount(0);
		await expect(
			page.getByRole("columnheader", { name: /Sessions|Experiments/ })
		).toHaveCount(0);
		// No row menu and no row expansion.
		await expect(
			draftRow.getByRole("button", { name: /More|Actions|Expand/ })
		).toHaveCount(0);
	});

	test("New cohort copies the create prompt", async ({ page, mockApi }) => {
		await mockApi({
			...baseMocks,
			"/api/v1/cohorts": { get: { items: [refunds], next_cursor: null } },
		});

		await page.goto(cohortsUrl);
		await page.getByRole("button", { name: "New cohort" }).click();

		await expect(page.getByText("Prompt copied")).toBeVisible();
		await expect
			.poll(() => page.evaluate(() => navigator.clipboard.readText()))
			.toContain("weather-agent");
	});

	test("the footer pages by cursor", async ({ page, mockApi }) => {
		await mockApi({
			...baseMocks,
			"/api/v1/cohorts": {
				get: ({ query }) =>
					query.cursor === "page-2"
						? { items: [later], next_cursor: null }
						: { items: [refunds], next_cursor: "page-2" },
			},
		});

		await page.goto(cohortsUrl);
		await expect(
			page.getByRole("link", { name: "Open cohort Refund regressions" })
		).toBeVisible();

		await page.getByRole("button", { name: "Next page" }).click();
		await expect(
			page.getByRole("link", { name: "Open cohort Later cohort" })
		).toBeVisible();
		const paged = getRequests(page).filter(
			(request) =>
				request.template === "/api/v1/cohorts" && request.query.cursor
		);
		expect(paged.at(-1)!.query.cursor).toBe("page-2");

		await page.getByRole("button", { name: "Previous page" }).click();
		await expect(
			page.getByRole("link", { name: "Open cohort Refund regressions" })
		).toBeVisible();
	});

	test("an agent with no cohorts shows only the empty state", async ({
		page,
		mockApi,
	}) => {
		await mockApi({ ...baseMocks, "/api/v1/cohorts": { get: emptyPage } });

		await page.goto(cohortsUrl);

		await expect(
			page.getByText("No cohorts for this agent yet.")
		).toBeVisible();
		await expect(
			page.getByText("Group sessions into a cohort to replay them together.")
		).toBeVisible();
		await expect(page.getByText("All cohorts")).toHaveCount(0);

		// New cohort moves up beside the agent's tabs.
		await page.getByRole("button", { name: "New cohort" }).click();
		await expect
			.poll(() => page.evaluate(() => navigator.clipboard.readText()))
			.toContain("weather-agent");
	});
});

test.describe("cohort page", () => {
	// The cohort page: tabs with New experiment, Refresh and ⋯ beside them, the
	// description, the version band, then the picked version's sessions or
	// experiment runs.

	const OLDER_VERSION_ID = "0198f2c1-5555-7f10-9c22-6b1d8e4a5f01";

	const cohort: components["schemas"]["CohortResponse"] = {
		...stamps,
		id: COHORT_ID,
		owner_id: ACCOUNT_ID,
		agent_id: AGENT_ID,
		name: "refund regressions",
		description: "Refunds issued after the policy service timed out.",
		metadata: {},
		latest_version: 2,
	};

	function version(
		id: string,
		number: number,
		sessionCount: number
	): components["schemas"]["CohortVersionResponse"] {
		return {
			...stamps,
			id,
			owner_id: ACCOUNT_ID,
			cohort_id: COHORT_ID,
			version: number,
			display_version: null,
			session_count: sessionCount,
		};
	}

	const sessions = [1, 2].map((index) => baselineSession(null, index).session);

	function cohortMocks(overrides: Mocks = {}): Mocks {
		return {
			...baseMocks([
				agentVersion(BASELINE_VERSION_ID, 1),
				agentVersion(RUN_VERSION_ID, 2),
			]),
			"/api/v1/cohorts/{cohort_id}": { get: cohort, delete: { status: 204 } },
			"/api/v1/cohorts/{cohort_id}/versions": {
				get: {
					next_cursor: null,
					items: [
						version(OLDER_VERSION_ID, 1, 1),
						version(COHORT_VERSION_ID, 2, 2),
					],
				},
			},
			"/api/v1/sessions": {
				get: ({ query }) =>
					query.cursor === "page-2"
						? { items: [sessions[1]!], next_cursor: null }
						: { items: [sessions[0]!], next_cursor: "page-2" },
			},
			"/api/v1/evaluations": {
				get: {
					next_cursor: null,
					items: [
						{
							...stamps,
							id: "0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f40",
							owner_id: ACCOUNT_ID,
							session_id: sessions[0]!.id,
							name: "policy_adherence",
							data_type: "bool",
							score: true,
							passed: true,
							evaluator_name: "policy_adherence",
							min_score: 0,
							max_score: 1,
						},
					],
				},
			},
			"/api/v1/experiments": {
				get: { items: [experiment], next_cursor: null },
			},
			"/api/v1/experiment-runs": { get: { items: runs, next_cursor: null } },
			...overrides,
		};
	}

	const cohortUrl = `/agents/${AGENT_ID}/cohorts/${COHORT_ID}`;

	test("the Sessions tab lists the newest version's scored sessions", async ({
		page,
		mockApi,
	}) => {
		await mockApi(cohortMocks());
		await page.goto(`${cohortUrl}/sessions`);

		await expect(
			page.getByText("Refunds issued after the policy service timed out.")
		).toBeVisible();
		await expect(
			page.getByRole("tab", { name: "Experiments" })
		).toHaveAttribute("href", `${cohortUrl}/experiments`);
		await expect(
			page.getByRole("link", { name: "New experiment" })
		).toHaveAttribute(
			"href",
			`/agents/${AGENT_ID}/experiments/new?cohort=${COHORT_ID}`
		);
		await expect(
			page.getByRole("button", { name: /Version v2/ })
		).toContainText("Current");

		await expect(
			page.getByRole("link", { name: "Session #0029" })
		).toBeVisible();
		await expect(
			page.getByRole("columnheader", { name: /policy_adherence/ })
		).toBeVisible();
		const sessionRequests = getRequests(page).filter(
			(request) => request.template === "/api/v1/sessions"
		);
		expect(sessionRequests.at(-1)!.query.filter).toContain(COHORT_VERSION_ID);

		// Columns turns a score column off.
		await page.getByRole("button", { name: "Columns" }).click();
		await page
			.getByRole("menuitemcheckbox", { name: /policy_adherence/ })
			.click();
		await page.keyboard.press("Escape");
		await expect(
			page.getByRole("columnheader", { name: /policy_adherence/ })
		).toHaveCount(0);

		// The footer pages by cursor.
		await page.getByRole("button", { name: "Next page" }).click();
		await expect(
			page.getByRole("link", { name: "Session #0030" })
		).toBeVisible();
		await page.getByRole("button", { name: "Previous page" }).click();
		await expect(
			page.getByRole("link", { name: "Session #0029" })
		).toBeVisible();
	});

	test("picking a version re-reads its sessions", async ({ page, mockApi }) => {
		await mockApi(cohortMocks());
		await page.goto(`${cohortUrl}/sessions`);

		await page.getByRole("button", { name: /Version v2/ }).click();
		const menu = page.getByRole("menu");
		await expect(menu.getByText("2 versions")).toBeVisible();
		await expect(menu.getByText("1 session", { exact: false })).toBeVisible();
		await menu.getByRole("menuitem", { name: /^v1/ }).click();

		const trigger = page.getByRole("button", { name: /Version v1/ });
		await expect(trigger).toBeVisible();
		await expect(trigger).not.toContainText("Current");
		await expect
			.poll(
				() =>
					getRequests(page)
						.filter((request) => request.template === "/api/v1/sessions")
						.at(-1)?.query.filter ?? ""
			)
			.toContain(OLDER_VERSION_ID);
	});

	test("Start interview hands over the prompt for the picked version", async ({
		page,
		mockApi,
	}) => {
		await mockApi(cohortMocks());
		await page.goto(`${cohortUrl}/sessions`);

		await page
			.getByRole("button", { name: "Start interview for new sessions" })
			.click();
		await expect
			.poll(() => page.evaluate(() => navigator.clipboard.readText()))
			.toContain(COHORT_VERSION_ID);
	});

	test("the Experiments tab lists the version's runs", async ({
		page,
		mockApi,
	}) => {
		await mockApi(cohortMocks());
		await page.goto(`${cohortUrl}/experiments`);

		const runRow = page.getByRole("row").filter({
			has: page.getByRole("link", { name: "policy-retry · run 2" }),
		});
		await expect(runRow).toBeVisible();
		await expect(runRow.getByText("returns-resolver")).toBeVisible();
		await expect(runRow.getByText("v2", { exact: true })).toBeVisible();
		await expect(page.getByRole("button", { name: "Columns" })).toHaveCount(0);
	});

	test("a version with no runs shows the empty tab", async ({
		page,
		mockApi,
	}) => {
		await mockApi(
			cohortMocks({ "/api/v1/experiment-runs": { get: emptyPage } })
		);
		await page.goto(`${cohortUrl}/experiments`);

		await expect(page.getByText("No experiment runs yet")).toBeVisible();
	});

	test("Delete cohort asks for DELETE, then returns to the cohorts", async ({
		page,
		mockApi,
	}) => {
		await mockApi(cohortMocks());
		await page.goto(`${cohortUrl}/sessions`);

		await page
			.getByRole("button", { name: "Actions for refund regressions" })
			.click();
		await page.getByRole("menuitem", { name: "Delete cohort" }).click();
		const dialog = page.getByRole("alertdialog", {
			name: "Delete refund regressions?",
		});
		const confirm = dialog.getByRole("button", { name: "Delete" });
		await expect(confirm).toBeDisabled();
		await dialog.getByLabel("Type DELETE to confirm").fill("DELETE");
		await confirm.click();

		await expect(page).toHaveURL(`/agents/${AGENT_ID}/cohorts`);
		expect(
			getRequests(page).some(
				(request) =>
					request.method === "delete" &&
					request.template === "/api/v1/cohorts/{cohort_id}"
			)
		).toBe(true);
	});

	test("a missing cohort shows not found", async ({ page, mockApi }) => {
		await mockApi(
			cohortMocks({ "/api/v1/cohorts/{cohort_id}": { get: { status: 404 } } })
		);
		await page.goto(`${cohortUrl}/sessions`);

		await expect(page.getByText("Cohort not found")).toBeVisible();
	});

	test("a missing cohort's versions also show not found", async ({
		page,
		mockApi,
	}) => {
		await mockApi(
			cohortMocks({
				"/api/v1/cohorts/{cohort_id}": {
					get: async () => {
						// The versions request reports the missing cohort first.
						await new Promise((resolve) => setTimeout(resolve, 300));
						return { status: 404 };
					},
				},
				"/api/v1/cohorts/{cohort_id}/versions": { get: { status: 404 } },
			})
		);
		await page.goto(`${cohortUrl}/sessions`);

		await expect(page.getByText("Cohort not found")).toBeVisible();
	});

	test("failed scores stay inside the Sessions tab", async ({
		page,
		mockApi,
	}) => {
		await mockApi(
			cohortMocks({ "/api/v1/evaluations": { get: { status: 500 } } })
		);
		await page.goto(`${cohortUrl}/experiments`);

		// The frame, its actions and the unrelated Experiments tab still render.
		await expect(page.getByText(cohort.description!)).toBeVisible();
		await expect(
			page.getByRole("button", { name: `Actions for ${cohort.name}` })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "policy-retry · run 2" })
		).toBeVisible();
	});
});
