import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

const agentId = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f44";
const ownerId = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const stamps = {
	created: "2026-09-08T10:00:00Z",
	updated: "2026-09-08T10:00:00Z",
};
const empty = { items: [], next_cursor: null };
const imported = {
	...stamps,
	id: "import-new",
	owner_id: ownerId,
	agent_id: agentId,
	agent_version_id: null,
	importer_version_id: "iv-1",
	connection_id: null,
	job_id: null,
	source: { type: "api", query: {} },
	params: {},
	evaluators: [],
	analyzers: [],
	stats: { created: 214, skipped: 0, failed: 0, failures: [] },
	error: null,
};
const insights = [
	{
		name: "refund-skips-policy-check",
		title: "Refunds skip the policy check when the order was edited",
		source_provider: "langfuse",
		coverage: { sessions_analyzed: 1240 },
		highlight: { finding_id: "bright" },
		findings: [
			{ id: "skip", title: "Policy check skipped", change_status: "new" },
			{ id: "bright", title: "Edits recover", kind: "bright_spot" },
		],
	},
	{
		name: "why-sessions-failed",
		title: "Why sessions failed",
		findings: [{ id: "f1", title: "Wrong order looked up" }],
	},
].map((item, index) => ({
	...stamps,
	...item,
	id: `insight-${index}`,
	agent_id: agentId,
	owner_id: ownerId,
	import_id: "import-new",
	metadata: {},
}));

test.beforeEach(async ({ mockApi }) => {
	await mockApi({
		"/api/v1/info": { get: { version: "0.0.0", auth_scheme: "none" } },
		"/api/v1/accounts/me": {
			get: {
				...stamps,
				id: ownerId,
				name: "Bart",
				email: "bart@zenml.io",
				is_service_account: false,
				is_admin: true,
				active: true,
				metadata: { finished_onboarding_survey: true },
			},
		},
		"/api/v1/accounts": { get: empty },
		"/api/v1/agents/{agent_id}/versions": { get: empty },
		"/api/v1/agents/{agent_id}": {
			get: {
				...stamps,
				id: agentId,
				owner_id: ownerId,
				name: "meridian-support",
				description: null,
				latest_version: 0,
			},
		},
		"/api/v1/imports": {
			get: {
				status: 200,
				body: {
					items: [
						imported,
						{ ...imported, id: "import-old", created: "2026-09-01T10:00:00Z" },
					],
					next_cursor: null,
				},
			},
		},
		"/api/v1/imports/{import_id}": {
			get: ({ pathParams }) => ({
				status: 200,
				body: { ...imported, id: pathParams.import_id },
			}),
		},
		"/api/v1/insights": {
			get: { status: 200, body: { items: insights, next_cursor: null } },
		},
		"/api/v1/insights/{insight_id}": {
			get: ({ pathParams }) => ({
				status: 200,
				body: insights.find((item) => item.id === pathParams.insight_id),
			}),
		},
		"/api/v1/sessions": {
			get: {
				status: 200,
				body: {
					items: [
						{
							...stamps,
							id: "session-1",
							number: 1,
							agent_id: agentId,
							owner_id: ownerId,
							origin: "imported",
							status: "completed",
							inputs: {},
							outputs: {},
							metadata: {},
						},
					],
					next_cursor: null,
				},
			},
		},
		"/api/v1/connections": { get: empty },
		"/api/v1/tasks": { get: empty },
	});
});

test("lists the agent's insights as cards that open their page", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.goto(`/agents/${agentId}/insights`);
	await expect(
		page.getByRole("tab", { name: "Insights", exact: true })
	).toHaveAttribute("aria-selected", "true");
	expect(
		getRequests(page).some(
			(request) =>
				request.template === "/api/v1/insights" &&
				request.query.filter?.includes(agentId) &&
				request.query.sort === "created:desc"
		)
	).toBe(true);

	const card = page.getByRole("link", {
		name: /Refunds skip the policy check/,
	});
	await card.click();
	await expect(page).toHaveURL(`/agents/${agentId}/insights/insight-0`);
	// The title sits in the breadcrumb; the page opens on the highlighted finding.
	await expect(
		page
			.getByRole("navigation", { name: "breadcrumb" })
			.getByText("Refunds skip the policy check when the order was edited")
	).toBeVisible();
	await expect(
		page.getByRole("link", { name: "Insights", exact: true })
	).toBeVisible();
	expect(errors).toEqual([]);
});

test("hands the whole agent over from the header", async ({ page }) => {
	await page.goto(`/agents/${agentId}/insights`);
	await page
		.getByRole("button", { name: "Improve your agent", exact: true })
		.click();
	await expect
		.poll(() => page.evaluate(() => navigator.clipboard.readText()))
		.toContain(agentId);
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
		"kitaru-investigation"
	);
});

test("keeps a status filter in the URL across a reload, never an empty one", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/insights": {
			get: ({ query }) => ({
				status: 200,
				body: {
					items: query.filter?.includes('"status"') ? [] : insights,
					next_cursor: null,
				},
			}),
		},
	});
	const filterParams = () =>
		[...new URL(page.url()).searchParams.keys()].filter((key) =>
			["status", "provider", "name", "title"].includes(key)
		);
	await page.goto(`/agents/${agentId}/insights`);
	await expect(
		page.getByRole("link", { name: /Why sessions failed/ })
	).toBeVisible();
	expect(filterParams()).toEqual([]);

	await page.getByRole("button", { name: "Filter", exact: true }).click();
	await page.getByRole("option", { name: "Status" }).click();
	await page.getByRole("combobox", { name: "Value" }).click();
	await page.getByRole("option", { name: "Archived" }).click();
	await page.keyboard.press("Escape");
	await expect(page.getByText("No insights match these filters")).toBeVisible();
	await expect(page).toHaveURL(/status=%5B%22eq%7Earchived%22%5D/);
	expect(filterParams()).toEqual(["status"]);

	await page.reload();
	await expect(page.getByText("No insights match these filters")).toBeVisible();
	await expect(
		page.getByRole("button", { name: /Filter:.*Status is.*Archived/ })
	).toBeVisible();
	const filters = getRequests(page)
		.filter((request) => request.template === "/api/v1/insights")
		.map((request) => request.query.filter);
	expect(filters).toContain(
		JSON.stringify({
			and: [
				{ field: "agent_id", op: "eq", value: agentId },
				{ field: "status", op: "eq", value: "archived" },
			],
		})
	);

	await page.getByRole("button", { name: "Clear filters" }).click();
	await expect(
		page.getByRole("link", { name: /Why sessions failed/ })
	).toBeVisible();
	expect(filterParams()).toEqual([]);
});
