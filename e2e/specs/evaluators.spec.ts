import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

test.describe("evaluators list", () => {
	// The evaluators list: rows that open their detail page, a name filter that
	// lives in the URL and reaches the API, and the page it becomes with nothing
	// registered.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const POLICY_ID = "0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f01";

	const TONE_ID = "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f02";

	const created = "2026-08-18T09:00:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	function evaluator(id: string, name: string, latestVersion: number) {
		return {
			...stamps,
			id,
			name,
			owner_id: ACCOUNT_ID,
			agent_id: null,
			description: null,
			provider: null,
			connection_schema: null,
			logo_url: null,
			latest_version: latestVersion,
			metadata: {},
		};
	}

	const policy = evaluator(POLICY_ID, "policy_adherence", 3);

	const tone = evaluator(TONE_ID, "tone", 2);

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

	/** The name a list request filtered on, if any. */
	function nameFilter(query: Record<string, string>) {
		return query.filter ? JSON.parse(query.filter) : undefined;
	}

	test("rows open the evaluator's detail page", async ({ page, mockApi }) => {
		await mockApi({
			...baseMocks,
			"/api/v1/evaluators": {
				get: { items: [policy, tone], next_cursor: null },
			},
		});

		await page.goto("/evaluators");

		const link = page.getByRole("link", { name: "Open evaluator tone" });
		await expect(link).toHaveAttribute("href", `/evaluators/${TONE_ID}`);
		await expect(
			page.getByRole("link", { name: "Open evaluator policy_adherence" })
		).toBeVisible();
		await expect(page.getByText("v3")).toBeVisible();
	});

	test("the name filter is addressable and reaches the API", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/evaluators": {
				get: ({ query }) => {
					const filter = nameFilter(query);
					const items = [policy, tone].filter(
						(row) => !filter || row.name.includes(filter.value)
					);
					return { items, next_cursor: null };
				},
			},
		});

		await page.goto("/evaluators");
		await expect(
			page.getByRole("link", { name: "Open evaluator tone" })
		).toBeVisible();

		await page.getByRole("button", { name: "Filter" }).click();
		await page.getByRole("option", { name: "Name" }).click();
		await page.getByRole("textbox", { name: "Value" }).fill("pol");
		await page.keyboard.press("Escape");

		await expect(page).toHaveURL("/evaluators?name=pol");
		await expect(
			page.getByRole("link", { name: "Open evaluator policy_adherence" })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Open evaluator tone" })
		).toHaveCount(0);

		const filtered = getRequests(page).filter(
			(request) =>
				request.template === "/api/v1/evaluators" && request.query.filter
		);
		expect(nameFilter(filtered.at(-1)!.query)).toEqual({
			field: "name",
			op: "contains",
			value: "pol",
		});

		// A deep link arrives with the filter applied.
		await page.reload();
		await expect(page.getByRole("button", { name: /Filter:/ })).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Open evaluator tone" })
		).toHaveCount(0);
	});
});

test.describe("evaluator detail", () => {
	// An evaluator's page shows one version at a time: the menu picks it, the
	// Details panel holds the evaluator's ids and metadata, and New version hands
	// off the revise prompt. A missing evaluator is the host's not-found page.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const EVALUATOR_ID = "0198f2c1-e4b1-7f10-9c22-6b1d8e4a09c2";

	const BLOB_ID = "0198f2c1-b10b-7f10-9c22-6b1d8e4a5f33";

	const created = "2026-08-12T09:00:00";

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
	} as const;

	const evaluatorMocks = {
		...baseMocks,
		"/api/v1/evaluators/{evaluator_id}": {
			get: {
				...stamps,
				id: EVALUATOR_ID,
				agent_id: null,
				owner_id: null,
				logo_url: null,
				name: "policy_adherence",
				description: "Checks refunds cite the policy in force.",
				latest_version: 2,
				metadata: { owner: "support-ops" },
			},
		},
		"/api/v1/evaluators/{evaluator_id}/versions": {
			get: {
				items: [
					{
						...stamps,
						id: "0198f2c1-0000-7f10-9c22-000000000002",
						evaluator_id: EVALUATOR_ID,
						version: 2,
						display_version: null,
						source: {
							type: "script" as const,
							entrypoint: "evals/policy_adherence.py:score",
							blob_id: BLOB_ID,
						},
					},
					{
						created: "2026-08-01T09:00:00",
						updated: "2026-08-01T09:00:00",
						id: "0198f2c1-0000-7f10-9c22-000000000001",
						evaluator_id: EVALUATOR_ID,
						version: 1,
						display_version: null,
						source: {
							type: "package" as const,
							entrypoint: "acme_evals.policy:score",
							requirement: "acme-evals==1.2",
						},
					},
				],
				next_cursor: null,
			},
		},
		// Too large to show, so the page never asks for the content.
		"/api/v1/blobs/{blob_id}": {
			get: {
				id: BLOB_ID,
				created,
				media_type: "text/x-python",
				sha256: "",
				size: 412 * 1024,
			},
		},
	};

	test("a missing evaluator shows the not-found page", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...evaluatorMocks,
			"/api/v1/evaluators/{evaluator_id}": {
				get: { status: 404, body: { detail: "Evaluator was not found" } },
			},
		});

		await page.goto(`/evaluators/${EVALUATOR_ID}`);

		await expect(page.getByText("Page not found")).toBeVisible();
	});
});
