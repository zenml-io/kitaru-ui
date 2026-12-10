import type { components } from "@zenml/shared-kitaru/api/openapi";
import { expect, test } from "../fixtures/test";
import {
	SESSION_AGENT_ID,
	SESSION_LEFT_ID,
	SESSION_RIGHT_ID,
	SESSION_VERSION_ID,
	SESSION_ACCOUNT_ID,
	sessionsPortMocks,
	portSession,
	portEvaluation,
} from "../fixtures/sessions-port";
import { getRequests } from "../helpers/mock-api";

const listPath = `/agents/${SESSION_AGENT_ID}/sessions`;

test.beforeEach(async ({ page, mockApi }) => {
	await page.addInitScript((accountId) => {
		localStorage.setItem(
			"kitaru.local-storage.access-token",
			`e30.${btoa(JSON.stringify({ sub: `account:${accountId}` }))}.mock`
		);
	}, SESSION_ACCOUNT_ID);
	await mockApi(sessionsPortMocks());
});

for (const [width, height] of [
	[1440, 900],
	[2000, 900],
] as const) {
	test(`long costs stay inside their cells before Started at ${width}px`, async ({
		page,
		mockApi,
	}) => {
		await page.setViewportSize({ width, height });
		await mockApi({
			"/api/v1/ui/sessions": {
				get: {
					items: ["0.0018827", "12345678.123456789"].map((cost, index) => ({
						session: {
							...portSession(index ? SESSION_RIGHT_ID : SESSION_LEFT_ID),
							cost,
						},
						evaluations: [],
					})),
					next_cursor: null,
				},
			},
		});
		await page.goto(listPath);
		const table = page.getByRole("table").last();
		await expect(table.getByRole("row")).toHaveCount(3);
		const started = table.getByRole("columnheader", {
			name: "Started",
			exact: true,
		});
		await expect(started).toBeVisible();
		const cost = table.getByRole("columnheader", { name: "Cost", exact: true });
		await expect(cost).toBeVisible();
		const costIndex = await cost.evaluate((cell) =>
			Array.from(cell.parentElement!.children).indexOf(cell)
		);
		const startedIndex = await started.evaluate((cell) =>
			Array.from(cell.parentElement!.children).indexOf(cell)
		);
		for (const row of await table
			.getByRole("row")
			.all()
			.then((rows) => rows.slice(1))) {
			const cells = row.getByRole("cell");
			const costCell = cells.nth(costIndex);
			const costBounds = await costCell.boundingBox();
			const textBounds = await costCell.locator("span").boundingBox();
			const startedBounds = await cells.nth(startedIndex).boundingBox();
			expect(costBounds).not.toBeNull();
			expect(textBounds).not.toBeNull();
			expect(startedBounds).not.toBeNull();
			expect(textBounds!.x + textBounds!.width).toBeLessThanOrEqual(
				costBounds!.x + costBounds!.width
			);
			expect(textBounds!.x + textBounds!.width).toBeLessThanOrEqual(
				startedBounds!.x
			);
		}
		await expect(table.getByText("$0.0018827", { exact: true })).toBeVisible();
	});
}

test("sessions toolbar scopes versions, pages and compares exactly two picked sessions", async ({
	page,
}) => {
	await page.goto(listPath);
	await expect(
		page.getByRole("link", { name: "Session #0214", exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("tablist", { name: "Agent sections" })
	).toBeVisible();
	await expect(page.getByText("Versions", { exact: true })).toHaveCount(0);
	await page.getByRole("button", { name: "Next page", exact: true }).click();
	await expect(
		page.getByRole("link", { name: "Session #0231", exact: true })
	).toBeVisible();
	await page.getByRole("combobox", { name: "Version", exact: true }).click();
	await page.getByRole("option", { name: /v3/ }).click();
	await expect(page).toHaveURL(new RegExp(`version=${SESSION_VERSION_ID}`));
	await expect(
		page.getByRole("link", { name: "Session #0214", exact: true })
	).toBeVisible();
	const requests = getRequests(page).filter(
		(request) => request.template === "/api/v1/ui/sessions"
	);
	expect(requests.at(-1)?.query.cursor).toBeUndefined();
	expect(requests.at(-1)?.query.filter).toContain(SESSION_VERSION_ID);
	await expect(
		page.getByRole("columnheader", { name: "Version", exact: true })
	).toHaveCount(0);

	await page
		.getByRole("checkbox", { name: "Select session #0214", exact: true })
		.click();
	await expect(
		page.getByRole("link", { name: "Compare", exact: true })
	).toHaveCount(0);
	await expect(
		page.getByRole("textbox", { name: "Search sessions" })
	).toHaveCount(0);
	await page
		.getByRole("checkbox", { name: "Select session #0219", exact: true })
		.click();
	await expect(
		page.getByRole("link", { name: "Compare", exact: true })
	).toHaveAttribute(
		"href",
		`/sessions/compare?left=${SESSION_LEFT_ID}&right=${SESSION_RIGHT_ID}`
	);
	await page
		.getByRole("button", { name: "Clear selection", exact: true })
		.click();
	await expect(
		page.getByRole("textbox", { name: "Search sessions" })
	).toBeVisible();
});

test("external id search survives reload and clears the page cursor", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/ui/sessions": {
			get: ({ query }) => ({
				items: query.filter?.includes("needle")
					? []
					: [
							{
								session: portSession(),
								evaluations: [portEvaluation(SESSION_LEFT_ID)],
							},
						],
				next_cursor: query.cursor ? null : "next-page",
			}),
		},
	});
	await page.goto(listPath);
	await page.getByRole("button", { name: "Next page", exact: true }).click();
	await page.getByRole("textbox", { name: "Search sessions" }).fill("needle");
	await expect(page).toHaveURL(/q=needle/);
	await expect(
		page.getByText("No sessions match these filters.", { exact: true })
	).toBeVisible();
	const requests = getRequests(page).filter(
		(request) => request.template === "/api/v1/ui/sessions"
	);
	expect(requests.at(-1)?.query.cursor).toBeUndefined();
	await page.reload();
	await expect(
		page.getByRole("textbox", { name: "Search sessions" })
	).toHaveValue("needle");
	await page
		.getByRole("button", { name: "Clear filters", exact: true })
		.click();
	await expect(page).toHaveURL(listPath);
	await expect(
		page.getByRole("link", { name: "Session #0214", exact: true })
	).toBeVisible();
});

test("session links keep their URL tabs and node details remain available", async ({
	page,
}) => {
	await page.goto(`/sessions/${SESSION_LEFT_ID}`);
	const tabs = page.getByRole("tablist", { name: "Session sections" });
	await expect(
		tabs.getByRole("tab", { name: "Session", exact: true })
	).toHaveAttribute("aria-selected", "true");
	await expect(
		tabs.getByRole("tab", { name: "Evaluations", exact: true })
	).toHaveAttribute("href", `/sessions/${SESSION_LEFT_ID}?tab=evaluations`);
	await expect(
		page.getByRole("complementary", { name: "Session detail" })
	).toBeVisible();
	await page.getByRole("button", { name: /First failure/ }).click();
	await expect(
		page.getByRole("complementary", { name: "Node detail" })
	).toBeVisible();
	await page
		.getByRole("button", { name: "Back to session details", exact: true })
		.click();
	await expect(
		page.getByRole("complementary", { name: "Session detail" })
	).toBeVisible();
	await tabs.getByRole("tab", { name: "Evaluations", exact: true }).click();
	await expect(
		page.getByRole("link", { name: "policy_check", exact: true })
	).toBeVisible();
	await expect(page.getByText("v2", { exact: true }).first()).toBeVisible();
	await page.reload();
	await expect(
		tabs.getByRole("tab", { name: "Evaluations", exact: true })
	).toHaveAttribute("aria-selected", "true");
	await tabs.getByRole("tab", { name: "Replays", exact: true }).click();
	await expect(
		page.getByRole("columnheader", { name: "Status", exact: true })
	).toBeVisible();
});

test("a missing session has a route not-found state", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/sessions/{session_id}": {
			get: { status: 404, body: { detail: "Session not found" } },
		},
	});
	await page.goto(`/sessions/${SESSION_LEFT_ID}`);
	await expect(
		page.getByText("Session not found", { exact: true })
	).toBeVisible();
});

test("unrelated comparison swaps URL sides and filters differences", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/replays": { get: { items: [], next_cursor: null } },
	});
	await page.goto(
		`/sessions/compare?left=${SESSION_LEFT_ID}&right=${SESSION_RIGHT_ID}`
	);
	await expect(
		page.getByRole("heading", { name: "Compare sessions", exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("switch", { name: "Show only differences", exact: true })
	).toBeChecked();
	await page
		.getByRole("switch", { name: "Show only differences", exact: true })
		.click();
	await expect(
		page.getByRole("switch", { name: "Show only differences", exact: true })
	).not.toBeChecked();
	await page.getByRole("button", { name: "Swap sides", exact: true }).click();
	await expect(page).toHaveURL(
		`/sessions/compare?left=${SESSION_RIGHT_ID}&right=${SESSION_LEFT_ID}`
	);
	await expect(
		page.getByRole("link", { name: "Open full session" }).first()
	).toHaveAttribute("href", `/sessions/${SESSION_RIGHT_ID}`);
});

test("notes save and delete through the shared record", async ({
	page,
	mockApi,
}) => {
	let notes: components["schemas"]["AnnotationResponse"][] = [];
	await mockApi({
		"/api/v1/annotations": {
			get: () => ({ items: notes, next_cursor: null }),
			post: ({ body }) => {
				const note: components["schemas"]["AnnotationResponse"] = {
					id: "0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f33",
					owner_id: SESSION_ACCOUNT_ID,
					session_id: SESSION_LEFT_ID,
					created: "2026-11-09T10:00:00",
					updated: "2026-11-09T10:00:00",
					selector: null,
					value:
						body && typeof body === "object" && "value" in body
							? body.value
							: "",
				};
				notes = [...notes, note];
				return note;
			},
		},
		"/api/v1/annotations/{annotation_id}": {
			delete: () => {
				notes = [];
				return { status: 204 };
			},
		},
	});
	await page.goto(`/sessions/${SESSION_LEFT_ID}`);
	const inspector = page.getByRole("complementary", { name: "Session detail" });
	await inspector.getByRole("tab", { name: /^Notes/ }).click();
	await inspector
		.getByRole("textbox", { name: "New note", exact: true })
		.fill("Check why the policy call timed out.");
	await inspector
		.getByRole("button", { name: "Save note", exact: true })
		.click();
	await expect(
		inspector.getByText("Check why the policy call timed out.", { exact: true })
	).toBeVisible();
	const post = getRequests(page).find(
		(request) =>
			request.template === "/api/v1/annotations" && request.method === "post"
	);
	expect(post?.body).toEqual({
		session_id: SESSION_LEFT_ID,
		selector: null,
		value: "Check why the policy call timed out.",
	});
	await inspector
		.getByRole("button", { name: "Delete note", exact: true })
		.click();
	await expect(
		inspector.getByText("Check why the policy call timed out.", { exact: true })
	).toHaveCount(0);
});

test("a failed session tab retries below the persistent header", async ({
	page,
	mockApi,
}) => {
	let failing = true;
	await mockApi({
		"/api/v1/evaluations": {
			get: () =>
				failing
					? { status: 503, body: { detail: "Scorer temporarily unavailable" } }
					: { items: [portEvaluation(SESSION_LEFT_ID)], next_cursor: null },
		},
	});
	await page.goto(`/sessions/${SESSION_LEFT_ID}?tab=evaluations`);
	await expect(
		page.getByText("Failed to load this tab", { exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("tablist", { name: "Session sections" })
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Replay", exact: true })
	).toBeVisible();
	failing = false;
	await page.getByRole("button", { name: "Retry", exact: true }).click();
	await expect(
		page.getByRole("link", { name: "policy_check", exact: true })
	).toBeVisible();
	await expect(page.getByText("v2", { exact: true }).first()).toBeVisible();
});

test("a replay pair keeps the original on the left", async ({ page }) => {
	await page.goto(
		`/sessions/compare?left=${SESSION_RIGHT_ID}&right=${SESSION_LEFT_ID}`
	);
	await expect(
		page.getByRole("heading", { name: "Compare sessions", exact: true })
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Swap sides", exact: true })
	).toHaveCount(0);
	await expect(
		page.getByRole("link", { name: "Open full session" }).first()
	).toHaveAttribute("href", `/sessions/${SESSION_LEFT_ID}`);
});

test("expanded node annotations stay clickable inside the themed dialog", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/annotations": {
			post: {
				id: "0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f33",
				owner_id: SESSION_ACCOUNT_ID,
				session_id: SESSION_LEFT_ID,
				created: "2026-11-09T10:00:00",
				updated: "2026-11-09T10:00:00",
				selector: null,
				value: "The policy request timed out.",
			},
		},
	});
	await page.goto(`/sessions/${SESSION_LEFT_ID}`);
	await page.getByRole("button", { name: /First failure/ }).click();
	await page.getByRole("button", { name: "Expand node", exact: true }).click();
	const expanded = page.getByRole("dialog", { name: /check_refund_policy/ });
	await expect(expanded).toBeVisible();
	const target = expanded.locator('[data-annot-path="/error"]');
	await target.evaluate((element) => {
		const text = document
			.createTreeWalker(element, NodeFilter.SHOW_TEXT)
			.nextNode();
		if (!text) throw new Error("Recorded error text missing");
		const range = document.createRange();
		range.setStart(text, 0);
		range.setEnd(text, "TimeoutError".length);
		window.getSelection()?.removeAllRanges();
		window.getSelection()?.addRange(range);
		document.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
	});
	await expanded.getByRole("button", { name: "Annotate", exact: true }).click();
	const composer = page.getByRole("dialog", { name: "New note", exact: true });
	await composer
		.getByRole("textbox", { name: "New note", exact: true })
		.fill("The policy request timed out.");
	await composer
		.getByRole("button", { name: "Save note", exact: true })
		.click();
	await expect(composer).toHaveCount(0);
	const post = getRequests(page).find(
		(request) =>
			request.template === "/api/v1/annotations" && request.method === "post"
	);
	expect(post?.body).toMatchObject({
		session_id: SESSION_LEFT_ID,
		selector: { path: "/error", span: { start: 0, end: 12 } },
		value: "The policy request timed out.",
	});
});

test("compiled note composer shows validation errors before saving", async ({
	page,
	mockApi,
}) => {
	await mockApi(sessionsPortMocks());
	await page.goto(`/sessions/${SESSION_LEFT_ID}`);
	const inspector = page.getByRole("complementary", { name: "Session detail" });
	await inspector.getByRole("tab", { name: /^Notes/ }).click();
	await inspector
		.getByRole("button", { name: "Save note", exact: true })
		.click();
	await expect(
		inspector.getByRole("textbox", { name: "New note", exact: true })
	).toHaveAccessibleDescription("Write a note.");
	expect(
		getRequests(page).filter((request) => request.method === "post")
	).toHaveLength(0);
});
