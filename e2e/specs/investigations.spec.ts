import { expect, test } from "../fixtures/test";
import {
	INVESTIGATION_AGENT_ID,
	INVESTIGATION_ID,
	investigations,
	investigationsMocks,
	COMPLETED_INVESTIGATION_ID,
	PENDING_INVESTIGATION_ID,
	investigationSessions,
} from "../helpers/investigations";
import { getRequests } from "../helpers/mock-api";
import { type components } from "@zenml/shared-kitaru/api/openapi";
import {
	SESSION_ACCOUNT_ID,
	SESSION_LEFT_ID,
	SESSION_RIGHT_ID,
} from "../fixtures/sessions-port";

test.describe("investigations list", () => {
	const list = `/agents/${INVESTIGATION_AGENT_ID}/investigations`;

	const [first] = investigations;

	test("rows link to the landing and show status, progress and verdicts", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(list);
		await expect(
			page.getByRole("link", { name: first!.name, exact: true })
		).toHaveAttribute(
			"href",
			`/agents/${INVESTIGATION_AGENT_ID}/investigations/${INVESTIGATION_ID}`
		);
		const row = page.getByRole("row").filter({ hasText: first!.name });
		await expect(row.getByText("In progress", { exact: true })).toBeVisible();
		await expect(row.getByText("1 of 2", { exact: true })).toBeVisible();
		// Each verdict count is a link to the investigation too, so a press on one
		// opens the row (Codex review finding 1).
		const problematic = row.getByRole("link", { name: "1 problematic" });
		await expect(problematic).toHaveAttribute(
			"href",
			`/agents/${INVESTIGATION_AGENT_ID}/investigations/${INVESTIGATION_ID}`
		);
		await expect(row.getByRole("link", { name: "0 acceptable" })).toBeVisible();
		const pending = page
			.getByRole("row")
			.filter({ hasText: "Escalations that never reached a human" });
		await expect(
			pending.getByText("Not started", { exact: true })
		).toBeVisible();
		await expect(pending.getByText("—", { exact: true })).toBeVisible();
		await problematic.click();
		await expect(page).toHaveURL(
			new RegExp(`/investigations/${INVESTIGATION_ID}$`)
		);
		await page.goBack();
		await page.getByRole("link", { name: first!.name, exact: true }).click();
		await expect(page).toHaveURL(
			new RegExp(`/investigations/${INVESTIGATION_ID}$`)
		);
	});

	test("columns can be hidden", async ({ page, mockApi }) => {
		await mockApi(investigationsMocks());
		await page.goto(list);
		await page.getByRole("button", { name: "Columns", exact: true }).click();
		await page
			.getByRole("menuitemcheckbox", { name: "Verdicts", exact: true })
			.click();
		await page.keyboard.press("Escape");
		await expect(
			page.getByRole("columnheader", { name: "Verdicts", exact: true })
		).toHaveCount(0);
		await expect(
			page.getByRole("columnheader", { name: "Status", exact: true })
		).toBeVisible();
	});

	test("search lives in the URL, survives reload and clears", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(list);
		await expect(
			page.getByRole("button", { name: "Status", exact: true })
		).toHaveCount(0);

		const search = page.getByRole("textbox", { name: "Search investigations" });
		await search.fill("REFUNDS");
		await expect(page).toHaveURL(/search=REFUNDS/);
		await expect(
			page.getByRole("link", { name: first!.name, exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("link", {
				name: "Escalations that never reached a human",
				exact: true,
			})
		).toHaveCount(0);
		// The first page has a next cursor, so the search says what it covers.
		await expect(
			page.getByText("Search applies to the loaded page of investigations.")
		).toBeVisible();

		await search.fill("missing");
		await expect(page).toHaveURL(/search=missing/);
		await page.reload();
		await expect(search).toHaveValue("missing");
		await expect(
			page.getByText("No investigations match your search.", { exact: true })
		).toBeVisible();
		await expect(
			page.getByText("Try a different name, or clear the search.", {
				exact: true,
			})
		).toBeVisible();
		await page
			.getByRole("button", { name: "Clear search", exact: true })
			.click();
		await expect(page).not.toHaveURL(/search=/);
		await expect(
			page.getByRole("link", { name: first!.name, exact: true })
		).toBeVisible();

		await search.fill("missing");
		await expect(page).toHaveURL(/search=missing/);
		await page.getByRole("button", { name: /All investigations/ }).click();
		await page
			.getByRole("menuitem", { name: "All investigations", exact: true })
			.click();
		await expect(page).not.toHaveURL(/search=/);
		await expect(search).toHaveValue("");
	});

	test("the footer pages by cursor", async ({ page, mockApi }) => {
		await mockApi(investigationsMocks());
		await page.goto(list);
		await expect(
			page.getByRole("button", { name: "Previous page", exact: true })
		).toBeDisabled();
		await page.getByRole("button", { name: "Next page", exact: true }).click();
		await expect(
			page.getByRole("link", { name: "Second page investigation", exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: first!.name, exact: true })
		).toHaveCount(0);
		expect(
			getRequests(page).some(
				(req) =>
					req.template === "/api/v1/investigations" &&
					req.query.cursor === "investigations-page-two"
			)
		).toBe(true);
		await expect(
			page.getByRole("button", { name: "Next page", exact: true })
		).toBeDisabled();
		await page
			.getByRole("button", { name: "Previous page", exact: true })
			.click();
		await expect(
			page.getByRole("link", { name: first!.name, exact: true })
		).toBeVisible();
	});

	test("New investigation hands over the start prompt", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(list);
		await page
			.getByRole("button", { name: "New investigation", exact: true })
			.click();
		await expect
			.poll(() => page.evaluate(() => navigator.clipboard.readText()))
			.toMatch(/start a new investigation of agent "meridian-support"/);
	});

	test("with no investigations the page is the start prompt, without a toolbar", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...investigationsMocks(),
			"/api/v1/investigations": { get: { items: [], next_cursor: null } },
		});
		await page.goto(list);
		await expect(
			page.getByRole("heading", { name: "No investigations yet.", exact: true })
		).toBeVisible();
		await expect(
			page.getByText(/start a new investigation of agent "meridian-support"/)
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Copy prompt", exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("textbox", { name: "Search investigations" })
		).toHaveCount(0);
		await expect(
			page.getByRole("button", { name: "New investigation", exact: true })
		).toHaveCount(0);
	});
});

test.describe("investigation landing summary", () => {
	// The landing (G1–G6) and Summary (S1–S5) of one investigation, plus its
	// route-level not-found (H2). INVESTIGATION_ID is in progress: one of its two
	// sessions carries a verdict (problematic) and they ask three questions.

	const list = `/agents/${INVESTIGATION_AGENT_ID}/investigations`;

	const landing = `${list}/${INVESTIGATION_ID}`;

	const name = "Refunds issued without a policy check";

	test("the landing shows the investigation's facts, verdicts and keys", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(landing);

		// G1: Agents › agent › Investigations › name, the status pill after it.
		const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
		await expect(crumbs.getByRole("link", { name: "Agents" })).toBeVisible();
		await expect(
			crumbs.getByRole("link", { name: "meridian-support" })
		).toBeVisible();
		await expect(
			crumbs.getByRole("link", { name: "Investigations" })
		).toHaveAttribute("href", list);
		await expect(crumbs.getByRole("heading", { name })).toHaveAttribute(
			"aria-current",
			"page"
		);
		await expect(crumbs.getByText("In progress")).toBeVisible();

		// G2: one Overview tab; Resume, because a session already has a verdict.
		await expect(page.getByRole("tab")).toHaveCount(1);
		await expect(page.getByRole("tab", { name: "Overview" })).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Resume reviewing" })
		).toHaveAttribute("href", `${landing}/review`);

		// G3: the facts.
		await expect(page.getByText("Description", { exact: true })).toBeVisible();
		await expect(
			page.getByText(
				"Did the agent check the refund policy before issuing a refund?"
			)
		).toBeVisible();
		await expect(page.getByText("1 of 2 sessions reviewed")).toBeVisible();
		await expect(page.getByText("Questions", { exact: true })).toBeVisible();
		await expect(page.getByText("Created", { exact: true })).toBeVisible();

		// G4: All details is folded until asked for.
		await expect(page.getByText("Updated", { exact: true })).toHaveCount(0);
		await page.getByRole("button", { name: "All details" }).click();
		await expect(page.getByText("Status", { exact: true })).toBeVisible();
		await expect(page.getByText("Sessions", { exact: true })).toBeVisible();
		await expect(page.getByText("Updated", { exact: true })).toBeVisible();

		// G5: the verdicts so far, with what is still waiting for one.
		const verdicts = page.getByRole("region", { name: "Verdicts" });
		await expect(verdicts.getByRole("list")).toHaveText(
			/Acceptable\s*0\s*Problematic\s*1\s*Uncertain\s*0\s*Not reviewed\s*1/
		);

		// G6: the walk's real bindings.
		for (const hint of [
			"next question",
			"previous",
			"set a verdict",
			"annotate the session",
		]) {
			await expect(page.getByText(hint, { exact: true })).toBeVisible();
		}
		await expect(page.getByText("⌘↵", { exact: true })).toBeVisible();
	});

	test("a finished investigation starts nothing new and lists no unreviewed sessions", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(`${list}/${COMPLETED_INVESTIGATION_ID}`);

		const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
		await expect(crumbs.getByText("Done")).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Resume reviewing" })
		).toBeVisible();
		await expect(page.getByText("2 of 2 sessions reviewed")).toBeVisible();
		await expect(page.getByText("Not reviewed")).toHaveCount(0);
	});

	test("an unknown investigation has a route not-found state", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(`${list}/0198f2c1-9aff-7f10-9c22-6b1d8e4a5f33`);

		await expect(
			page.getByText("Investigation not found", { exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Back to investigations" })
		).toHaveAttribute("href", list);
	});

	test("the summary counts what was reviewed and hands a prompt back", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(`${landing}/summary`);

		// S1: the name is a rung back to the landing, Summary is the leaf.
		const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
		await expect(crumbs.getByRole("link", { name })).toHaveAttribute(
			"href",
			landing
		);
		await expect(
			crumbs.getByRole("heading", { name: "Summary" })
		).toHaveAttribute("aria-current", "page");

		// S2: the seam line measures reviewed of total.
		const progress = page.getByRole("progressbar", {
			name: "1 of 2 sessions reviewed",
		});
		await expect(progress).toHaveAttribute("aria-valuenow", "1");
		await expect(progress).toHaveAttribute("aria-valuemax", "2");

		// S3 and S4: lede, chips and tiles.
		await expect(
			page.getByRole("heading", {
				name: "1 session reviewed. 0 notes written.",
			})
		).toBeVisible();
		await expect(page.getByText(/^Problematic\s*1$/)).toBeVisible();
		await expect(
			page.getByText("Sessions reviewed", { exact: true })
		).toBeVisible();
		await expect(
			page.getByText("Notes written", { exact: true })
		).toBeVisible();

		// S5: the paste-back card.
		await expect(
			page.getByRole("heading", { name: "Back to the terminal" })
		).toBeVisible();
		await expect(page.getByRole("heading", { name: "Prompt" })).toBeVisible();
		await page.getByRole("button", { name: "Copy prompt" }).click();
		await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
		await expect
			.poll(() => page.evaluate(() => navigator.clipboard.readText()))
			.toContain(name);

		await page.getByRole("button", { name: "Done", exact: true }).click();
		await expect(page).toHaveURL(list);
	});

	test("review keeps the investigation's name as a rung back to the landing", async ({
		page,
		mockApi,
	}) => {
		await mockApi(investigationsMocks());
		await page.goto(`${landing}/review`);

		const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
		await expect(crumbs.getByRole("link", { name })).toHaveAttribute(
			"href",
			landing
		);
		await expect(
			crumbs.getByRole("heading", { name: "Review" })
		).toHaveAttribute("aria-current", "page");
	});
});

test.describe("investigation review", () => {
	// The Review walk (I6) on mockApi. The pending investigation opens at its first
	// step: session #214 asks one question pointed at its policy check, session
	// #219 asks two at nothing in particular — three steps over two sessions.

	/** The fourth port node, `check_refund_policy`, which the question points at. */
	const POLICY_NODE_ID = "0198f2c1-9999-7f10-9c22-000000000004";

	const REVIEW_URL = `/agents/${INVESTIGATION_AGENT_ID}/investigations/${PENDING_INVESTIGATION_ID}/review`;

	test.beforeEach(async ({ page, mockApi }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.addInitScript((accountId) => {
			localStorage.setItem(
				"kitaru.local-storage.access-token",
				`e30.${btoa(JSON.stringify({ sub: `account:${accountId}` }))}.mock`
			);
		}, SESSION_ACCOUNT_ID);

		let notes: components["schemas"]["AnnotationResponse"][] = [];
		await mockApi({
			...investigationsMocks(),
			"/api/v1/investigations/{investigation_id}/sessions": {
				get: ({ pathParams }) => ({
					items: investigationSessions(pathParams.investigation_id).map((row) =>
						row.session_id === SESSION_LEFT_ID
							? {
									...row,
									questions: row.questions.map((question) => ({
										...question,
										highlights: [
											{
												selector: {
													node_id: POLICY_NODE_ID,
													path: null,
													span: null,
												},
												description: "The policy check timed out here.",
											},
										],
									})),
								}
							: row
					),
					next_cursor: null,
				}),
			},
			"/api/v1/annotations": {
				get: () => ({ items: notes, next_cursor: null }),
				post: ({ body }) => {
					const note: components["schemas"]["AnnotationResponse"] = {
						id: "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f33",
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
		});
	});

	test("the band says where the walk is and links the session", async ({
		page,
	}) => {
		await page.goto(REVIEW_URL);

		await expect(
			page.getByRole("heading", { name: "Session 1 of 2", exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "#0214", exact: true })
		).toHaveAttribute("href", `/sessions/${SESSION_LEFT_ID}`);
		await expect(
			page.getByText("Question 1 of 3", { exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("progressbar", { name: "Question 1 of 3" })
		).toHaveAttribute("aria-valuenow", "1");
		// The pointed question is asked at its node, in the I6 card.
		await expect(
			page.getByText("The policy check timed out here.", { exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("textbox", { name: "Was the refund policy checked?" })
		).toBeVisible();
	});

	test("the page header's Details toggle hides and shows the session panel", async ({
		page,
	}) => {
		await page.goto(REVIEW_URL);
		// The pointed question reveals its node, so the panel opens on that node's
		// detail rather than the session's.
		const panel = page.getByRole("complementary", {
			name: /^(Session|Node) detail$/,
		});

		// Review opens with the panel beside the record.
		await expect(panel).toBeVisible();
		await page
			.getByRole("button", { name: "Hide session details", exact: true })
			.click();
		await expect(panel).toBeHidden();
		await page
			.getByRole("button", { name: "Show session details", exact: true })
			.click();
		await expect(panel).toBeVisible();
	});

	test("a verdict commits on its key, gates Next, and the walk moves", async ({
		page,
	}) => {
		await page.goto(REVIEW_URL);
		await expect(
			page.getByRole("heading", { name: "Session 1 of 2", exact: true })
		).toBeVisible();

		const next = page.getByRole("button", { name: "Next", exact: true });
		await expect(next).toBeDisabled();
		await expect(
			page.getByRole("button", { name: "Skip", exact: true })
		).toBeVisible();

		// Trying to move on unjudged says why, on the rail.
		await page.keyboard.press("ArrowRight");
		await expect(
			page.getByText("Pick a verdict to continue", { exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("heading", { name: "Session 1 of 2", exact: true })
		).toBeVisible();

		await page.keyboard.press("1");
		const group = page.getByRole("group", {
			name: "Verdict for this session",
		});
		await expect(
			group.getByRole("button", { name: "Acceptable" })
		).toHaveAttribute("aria-pressed", "true");
		await expect
			.poll(
				() =>
					getRequests(page).find(
						(request) =>
							request.method === "patch" &&
							request.template ===
								"/api/v1/investigations/{investigation_id}/sessions/{session_id}"
					)?.body
			)
			.toEqual({ verdict: "acceptable" });
		expect(
			getRequests(page).find(
				(request) =>
					request.method === "patch" &&
					request.template ===
						"/api/v1/investigations/{investigation_id}/sessions/{session_id}"
			)?.pathParams
		).toEqual({
			investigation_id: PENDING_INVESTIGATION_ID,
			session_id: SESSION_LEFT_ID,
		});
		await expect(page.getByText("Pick a verdict to continue")).toHaveCount(0);
		// Skip is for the unjudged; judged, Next is the way on.
		await expect(
			page.getByRole("button", { name: "Skip", exact: true })
		).toHaveCount(0);
		await expect(next).toBeEnabled();

		await next.click();
		await expect(
			page.getByRole("heading", { name: "Session 2 of 2", exact: true })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "#0219", exact: true })
		).toHaveAttribute("href", `/sessions/${SESSION_RIGHT_ID}`);
		await expect(
			page.getByText("Question 2 of 3", { exact: true })
		).toBeVisible();

		// Skip passes an unjudged step; Prev goes back one.
		await page.getByRole("button", { name: "Skip", exact: true }).click();
		await expect(
			page.getByText("Question 3 of 3", { exact: true })
		).toBeVisible();
		await page.getByRole("button", { name: "Prev", exact: true }).click();
		await expect(
			page.getByText("Question 2 of 3", { exact: true })
		).toBeVisible();

		await page.getByRole("button", { name: "I'm done", exact: true }).click();
		await expect(page).toHaveURL(
			`/agents/${INVESTIGATION_AGENT_ID}/investigations/${PENDING_INVESTIGATION_ID}/summary`
		);
	});

	test("Annotate session posts a note about the whole session", async ({
		page,
	}) => {
		await page.goto(REVIEW_URL);
		await expect(
			page.getByText("The policy check timed out here.", { exact: true })
		).toBeVisible();

		await page
			.getByRole("button", { name: "Annotate session", exact: true })
			.click();
		const note = page.getByRole("dialog", { name: "Annotate session" });
		await note
			.getByRole("textbox", { name: "New note", exact: true })
			.fill("The agent refunded without a policy result.");
		await note.getByRole("button", { name: "Save note", exact: true }).click();

		await expect
			.poll(
				() =>
					getRequests(page).find(
						(request) =>
							request.template === "/api/v1/annotations" &&
							request.method === "post"
					)?.body
			)
			.toEqual({
				session_id: SESSION_LEFT_ID,
				selector: null,
				value: "The agent refunded without a policy result.",
			});
		await expect(note).toBeHidden();
	});
});
