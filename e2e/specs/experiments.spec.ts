import { expect, test } from "../fixtures/test";
import {
	baselineSession,
	experimentsMocks,
	experiment,
	AGENT_ID,
	COHORT_VERSION_ID,
	EXPERIMENT_ID,
	runs,
} from "../helpers/experiments";
import { getRequests } from "../helpers/mock-api";

const detail = `/experiments/${EXPERIMENT_ID}`;
const list = `/agents/${AGENT_ID}/experiments`;

test("catalogue filters stay in the URL and columns can be changed", async ({
	page,
	mockApi,
}) => {
	await mockApi(experimentsMocks());
	await page.goto(list);
	await expect(
		page.getByRole("columnheader", { name: "Last run" })
	).toBeVisible();
	await expect(
		page.getByRole("heading", { name: "Experiments", exact: true })
	).toHaveCount(0);
	await page
		.getByRole("textbox", { name: "Search experiments" })
		.fill("missing");
	await expect(page).toHaveURL(/search=missing/);
	await expect(
		page.getByText("No experiments match these filters.")
	).toBeVisible();
	await page.reload();
	await expect(
		page.getByRole("textbox", { name: "Search experiments" })
	).toHaveValue("missing");
	await page
		.getByRole("button", { name: "Clear filters", exact: true })
		.click();
	await expect(
		page.getByRole("link", { name: experiment.name, exact: true })
	).toBeVisible();
	await page.getByRole("button", { name: "Columns", exact: true }).click();
	await page
		.getByRole("menuitemcheckbox", { name: "Updated", exact: true })
		.click();
	await page.keyboard.press("Escape");
	await expect(
		page.getByRole("columnheader", { name: "Updated", exact: true })
	).toHaveCount(0);
	await page.getByRole("button", { name: "Evaluator", exact: true }).click();
	await page
		.getByRole("menuitemcheckbox", { name: "policy_adherence", exact: true })
		.click();
	await expect(page).toHaveURL(/evaluator=policy_adherence/);
});

test("run selection, linked views, evaluation panel and comparison survive navigation", async ({
	page,
	mockApi,
}) => {
	await mockApi(experimentsMocks());
	await page.goto(`${detail}?run=2`);
	await expect(
		page.getByRole("combobox", { name: "Selected run" })
	).toBeVisible();
	// Overview skips replays, cohort evaluations, and full cohort-list fan-out
	// until the user opens the evaluation drawer or Sessions tab.
	const overviewRequests = getRequests(page);
	expect(
		overviewRequests.some((req) => req.template === "/api/v1/replays")
	).toBe(false);
	expect(
		overviewRequests.some(
			(req) =>
				req.template === "/api/v1/cohorts" ||
				req.template === "/api/v1/cohorts/{cohort_id}/versions"
		)
	).toBe(false);
	expect(
		overviewRequests.some(
			(req) =>
				req.template === "/api/v1/ui/sessions" &&
				(req.query.filter ?? "").includes(COHORT_VERSION_ID)
		)
	).toBe(false);
	expect(
		overviewRequests.some(
			(req) =>
				req.template === "/api/v1/sessions" &&
				(req.query.filter ?? "").includes(COHORT_VERSION_ID)
		)
	).toBe(true);
	await page
		.getByRole("button", { name: "Open the policy_adherence evaluation" })
		.click();
	await expect(
		page.getByRole("button", { name: "Close evaluation", exact: true }).first()
	).toBeVisible();
	await expect(page).toHaveURL(/eval=policy_adherence/);
	const panelResize = page.getByRole("separator", {
		name: "Resize evaluation panel",
	});
	// Focus the panel away from tooltip triggers so Escape closes the panel.
	await panelResize.hover();
	await panelResize.press("Escape");
	await expect(page).not.toHaveURL(/eval=/);
	await page.getByRole("tab", { name: "Sessions", exact: true }).click();
	await expect(page).toHaveURL(/tab=sessions/);
	await expect(
		page.getByRole("tab", { name: "Overview", exact: true })
	).toHaveAttribute("href", /run=2/);
	await page.getByRole("tab", { name: "Overview", exact: true }).click();
	await page.getByRole("combobox", { name: "Selected run" }).click();
	await page.getByRole("option", { name: "Run #1", exact: true }).click();
	await expect(page).toHaveURL(/run=1/);
	await page.getByRole("button", { name: "Compare runs", exact: true }).click();
	await page
		.getByRole("checkbox", { name: "Select run #2", exact: true })
		.check();
	await expect(
		page.getByRole("button", { name: "Compare", exact: true })
	).toBeDisabled();
	await page
		.getByRole("checkbox", { name: "Select run #1", exact: true })
		.check();
	await page.getByRole("link", { name: "Compare", exact: true }).click();
	await expect(page).toHaveURL(/compare\?a=2&b=1/);
	await expect(
		page.getByRole("heading", { name: "Cohort overlap", exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("heading", { name: "Paired sessions", exact: true })
	).toBeVisible();
});

test("experiment list cursors move forward and reset when filters change", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...experimentsMocks(),
		"/api/v1/experiments": {
			get: ({ query }) =>
				query.cursor
					? {
							items: [
								{
									...experiment,
									id: "0198f2c1-6666-7f10-9c22-6b1d8e4a5f44",
									name: "second-page",
								},
							],
							next_cursor: null,
						}
					: { items: [experiment], next_cursor: "page-two" },
		},
	});
	await page.goto(list);
	await page.getByRole("button", { name: "Next page", exact: true }).click();
	await expect(
		page.getByRole("link", { name: "second-page", exact: true })
	).toBeVisible();
	await page
		.getByRole("textbox", { name: "Search experiments" })
		.fill("policy");
	await expect(
		page.getByRole("link", { name: experiment.name, exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Previous page", exact: true })
	).toBeDisabled();
	expect(
		getRequests(page).some(
			(req) =>
				req.template === "/api/v1/experiments" &&
				req.query.cursor === "page-two"
		)
	).toBe(true);
});

test("empty, missing and failed experiment states are explicit", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...experimentsMocks(),
		"/api/v1/experiments": { get: { items: [], next_cursor: null } },
	});
	await page.goto(list);
	await expect(
		page.getByText("No experiments yet", { exact: true })
	).toBeVisible();
	await mockApi({
		"/api/v1/experiments/{experiment_id}": {
			get: { status: 404, body: { detail: "not found" } },
		},
	});
	await page.goto(`${detail}?run=2`);
	await expect(
		page.getByText("Experiment not found", { exact: true })
	).toBeVisible();
	await mockApi({
		...experimentsMocks(),
		"/api/v1/experiment-runs": {
			get: {
				items: [
					{
						...runs[0]!,
						status: "failed",
						error: "No workers could finish the replay.",
					},
				],
				next_cursor: null,
			},
		},
		"/api/v1/ui/sessions": { get: { items: [], next_cursor: null } },
	});
	await page.goto(`${detail}?run=2`);
	await expect(
		page.getByText("No workers could finish the replay.", { exact: true })
	).toBeVisible();
});

test("both forms keep create and start payloads", async ({ page, mockApi }) => {
	await mockApi(experimentsMocks());
	await page.goto(`/agents/${AGENT_ID}/experiments/new`);
	await page
		.getByRole("textbox", { name: "Name", exact: true })
		.fill("new-policy");
	await page.getByRole("checkbox", { name: /policy_adherence/ }).check();
	await page
		.getByRole("button", { name: "Create and run", exact: true })
		.click();
	await expect(page).toHaveURL(`${detail}/run`);
	const create = getRequests(page).find(
		(req) => req.method === "post" && req.template === "/api/v1/experiments"
	);
	expect(create?.body).toMatchObject({
		agent_id: AGENT_ID,
		name: "new-policy",
		evaluators: [{ evaluator: "policy_adherence" }],
	});
	await page.getByRole("button", { name: "Start run", exact: true }).click();
	await expect(page).toHaveURL(/run=3/);
	expect(
		getRequests(page).find(
			(req) =>
				req.method === "post" &&
				req.template === "/api/v1/experiments/{experiment_id}/runs"
		)?.body
	).toMatchObject({
		cohort_version_id: runs[0]!.cohort_version_id,
		agent_version_id: runs[0]!.agent_version_id,
		evaluate_baselines: false,
	});
});

test("select all keeps pairwise comparison disabled past two runs", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...experimentsMocks(),
		"/api/v1/experiment-runs": {
			get: {
				items: [
					...runs,
					{
						...runs[0]!,
						id: "0198f2c1-7777-7f10-9c22-6b1d8e4a5f79",
						number: 3,
					},
				],
				next_cursor: null,
			},
		},
	});
	await page.goto(`${detail}?run=2`);
	await page.getByRole("button", { name: "Compare runs", exact: true }).click();
	await page
		.getByRole("checkbox", { name: "Select run #2", exact: true })
		.check();
	await page.getByRole("button", { name: "Select all 3", exact: true }).click();
	await expect(
		page.getByText("3 runs selected", { exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Compare", exact: true })
	).toBeDisabled();
	await expect(page.locator('[data-slot="selection-bar"]')).toHaveCount(1);
	await page
		.getByRole("button", { name: "Clear selection", exact: true })
		.click();
	await expect(
		page.getByRole("button", { name: "Compare runs", exact: true })
	).toHaveCount(0);
	await expect(
		page.getByRole("button", { name: "Cancel", exact: true })
	).toBeVisible();
});

test("a failed secondary request retries below the experiment frame", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...experimentsMocks(),
		"/api/v1/ui/sessions": {
			get: { status: 500, body: { detail: "Temporary scores failure" } },
		},
	});
	await page.goto(`${detail}?run=2`);
	await expect(
		page.getByRole("button", { name: "Retry", exact: true })
	).toBeVisible({ timeout: 15000 });
	await expect(
		page.getByRole("link", { name: "Run experiment", exact: true })
	).toBeVisible();
	await mockApi(experimentsMocks());
	await page.getByRole("button", { name: "Retry", exact: true }).click();
	await expect(
		page.getByRole("button", { name: "Open the policy_adherence evaluation" })
	).toBeVisible();
});

test("duplicate and unknown comparison pairs explain the problem", async ({
	page,
	mockApi,
}) => {
	await mockApi(experimentsMocks());
	await page.goto(`${detail}/compare?a=2&b=2`);
	await expect(
		page.getByText("Run #2 is on both sides", { exact: true })
	).toBeVisible();
	await page.goto(`${detail}/compare?a=9&b=1`);
	await expect(
		page.getByText("Run #9 is not a run of this experiment", { exact: true })
	).toBeVisible();
});

test("status matches an older run while the latest run stays visible", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...experimentsMocks(),
		"/api/v1/experiment-runs": {
			get: {
				items: [runs[0]!, { ...runs[1]!, status: "failed" }],
				next_cursor: null,
			},
		},
	});
	await page.goto(`${list}?status=failed`);
	await expect(page.getByRole("note")).toHaveText(
		"Status matches any loaded run; Last run shows the newest loaded run."
	);
	const row = page.getByRole("row").filter({
		has: page.getByRole("link", { name: experiment.name, exact: true }),
	});
	await expect(row.getByText("Completed", { exact: true })).toBeVisible();
});

test("compiled experiment form shows validation errors before creating", async ({
	page,
	mockApi,
}) => {
	await mockApi(experimentsMocks());
	await page.goto(`/agents/${AGENT_ID}/experiments/new`);
	await page
		.getByRole("button", { name: "Create experiment", exact: true })
		.click();
	await expect(
		page.getByRole("textbox", { name: "Name", exact: true })
	).toHaveAccessibleDescription("Enter a name.");
	expect(
		getRequests(page).filter((request) => request.method === "post")
	).toHaveLength(0);
});

test("long experiment session lists scroll with the mouse wheel to reveal the final row", async ({
	page,
	mockApi,
}) => {
	const count = 30;
	const manySessions = Array.from({ length: count }, (_, index) => {
		const recorded = baselineSession(runs[0]!.agent_version_id, index);
		return {
			...recorded,
			session: {
				...recorded.session,
				number: 2489 - index,
				origin: "replay" as const,
			},
		};
	});
	await mockApi({
		...experimentsMocks(),
		"/api/v1/ui/sessions": {
			get: ({ query }) => ({
				items: (query.filter ?? "").includes(runs[0]!.cohort_version_id)
					? []
					: manySessions,
				next_cursor: null,
			}),
		},
	});
	await page.goto(`${detail}?run=2&tab=sessions`);
	const firstLink = page.getByRole("link", { name: "#2489", exact: true });
	const lastLink = page.getByRole("link", {
		name: `#${2489 - (count - 1)}`,
		exact: true,
	});
	await expect(firstLink).toBeVisible();
	const firstBox = await firstLink.boundingBox();
	expect(firstBox).not.toBeNull();
	await page.mouse.move(
		firstBox!.x + firstBox!.width / 2,
		firstBox!.y + firstBox!.height / 2
	);
	await page.mouse.wheel(0, 4000);
	const viewportHeight = page.viewportSize()!.height;
	await expect
		.poll(async () => {
			const box = await lastLink.boundingBox();
			return box !== null && box.y >= 0 && box.y + box.height <= viewportHeight;
		})
		.toBe(true);
	await expect(lastLink).toBeInViewport();
});
