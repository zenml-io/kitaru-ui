import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

test.describe("agents list", () => {
	// The agents list: rows that open the agent's sessions, a name filter that
	// lives in the URL and reaches the API, and the row menu's delete.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const WEATHER_ID = "0198f2c1-aaaa-7f10-9c22-6b1d8e4a5f01";

	const SUPPORT_ID = "0198f2c1-bbbb-7f10-9c22-6b1d8e4a5f02";

	const created = "2026-08-18T09:00:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	function agent(
		id: string,
		name: string,
		latestVersion: number,
		description: string | null
	) {
		return {
			...stamps,
			id,
			name,
			owner_id: ACCOUNT_ID,
			description,
			latest_version: latestVersion,
		};
	}

	const weather = agent(
		WEATHER_ID,
		"weather-agent",
		3,
		"Forecasts the weather."
	);

	const support = agent(SUPPORT_ID, "support-agent", 0, null);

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

	test("rows open the agent's sessions", async ({ page, mockApi }) => {
		await mockApi({
			...baseMocks,
			"/api/v1/agents": {
				get: { items: [weather, support], next_cursor: null },
			},
		});

		await page.goto("/agents");

		await expect(
			page.getByRole("link", { name: "Open agent weather-agent" })
		).toHaveAttribute("href", `/agents/${WEATHER_ID}/sessions`);
		await expect(
			page.getByRole("link", { name: "Open agent support-agent" })
		).toBeVisible();
		await expect(page.getByText("Forecasts the weather.")).toBeVisible();
		// No version: a dash stands in for Latest version (empty description is omitted)
		await expect(
			page.getByRole("row").filter({ hasText: "support-agent" }).getByText("—")
		).toHaveCount(1);
		await expect(page.getByText("v3")).toBeVisible();
	});

	test("the name filter is addressable and reaches the API", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			...baseMocks,
			"/api/v1/agents": {
				get: ({ query }) => {
					const filter = nameFilter(query);
					const items = [weather, support].filter(
						(row) => !filter || row.name.includes(filter.value)
					);
					return { items, next_cursor: null };
				},
			},
		});

		await page.goto("/agents");
		await expect(
			page.getByRole("link", { name: "Open agent support-agent" })
		).toBeVisible();

		await page.getByRole("button", { name: "Filter" }).click();
		await page.getByRole("option", { name: "Name" }).click();
		await page.getByRole("textbox", { name: "Value" }).fill("weath");
		await page.keyboard.press("Escape");

		await expect(page).toHaveURL("/agents?name=weath");
		await expect(
			page.getByRole("link", { name: "Open agent weather-agent" })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Open agent support-agent" })
		).toHaveCount(0);

		const filtered = getRequests(page).filter(
			(request) => request.template === "/api/v1/agents" && request.query.filter
		);
		expect(nameFilter(filtered.at(-1)!.query)).toEqual({
			field: "name",
			op: "contains",
			value: "weath",
		});

		// A deep link arrives with the filter applied.
		await page.reload();
		await expect(page.getByRole("button", { name: /Filter:/ })).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Open agent support-agent" })
		).toHaveCount(0);
	});

	test("a row's menu opens the delete confirm", async ({ page, mockApi }) => {
		await mockApi({
			...baseMocks,
			"/api/v1/agents": {
				get: { items: [weather, support], next_cursor: null },
			},
		});

		await page.goto("/agents");
		const row = page.getByRole("row").filter({ hasText: "support-agent" });
		await row.hover();
		await row.getByRole("button", { name: "More for support-agent" }).click();
		await page.getByRole("menuitem", { name: "Delete agent" }).click();

		await expect(page.getByText("Delete support-agent?")).toBeVisible();
	});

	test("agents: a short list puts its pager directly below its rows", async ({
		page,
		mockApi,
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await mockApi({
			...baseMocks,
			"/api/v1/agents": {
				get: { items: [weather, support], next_cursor: "more" },
			},
		});
		await page.goto("/agents");
		const table = page.getByRole("table").last();
		await expect(table.getByRole("row")).toHaveCount(3);
		const next = page.getByRole("button", { name: "Next page", exact: true });
		await expect(next).toBeVisible();
		const row = await table.getByRole("row").last().boundingBox();
		if (!row) throw new Error("The last row has no rendered bounds.");
		const footer = await next.evaluate((button) => {
			const element = button.closest('[data-slot="table-footer"]');
			if (!element) throw new Error("The pager has no footer.");
			return element.getBoundingClientRect().y;
		});
		expect(footer - row.y - row.height).toBeGreaterThanOrEqual(-1);
		expect(footer - row.y - row.height).toBeLessThanOrEqual(2);
	});
});

test.describe("agent frame", () => {
	// The frame around an agent's tabs: the header's trail ends at the agent with
	// its ⋯ menu beside it, the tabs are links, and a page below a tab names that
	// tab in its trail.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const AGENT_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f44";

	const created = "2026-08-18T09:00:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	test.beforeEach(async ({ mockApi }) => {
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
			"/api/v1/accounts": { get: emptyPage },
			"/api/v1/agents/{agent_id}": {
				get: {
					...stamps,
					id: AGENT_ID,
					owner_id: ACCOUNT_ID,
					name: "weather-agent",
					description: null,
					latest_version: 0,
				},
			},
			"/api/v1/agents/{agent_id}/versions": { get: emptyPage },
			"/api/v1/cohorts": { get: emptyPage },
			"/api/v1/evaluators": { get: emptyPage },
			"/api/v1/experiments": { get: emptyPage },
			"/api/v1/workers": { get: emptyPage },
			"/api/v1/tasks": { get: emptyPage },
		});
	});

	test("an agent tab's trail ends at the agent, with its menu beside it", async ({
		page,
	}) => {
		await page.goto(`/agents/${AGENT_ID}/cohorts`);
		const header = page.locator("header").first();

		await expect(
			header.getByText("weather-agent", { exact: true })
		).toBeVisible();
		// The agent's name is a record's name, so it reads in mono.
		await expect(
			header.getByText("weather-agent", { exact: true })
		).toHaveClass(/font-mono/);
		await expect(header.getByText("Cohorts", { exact: true })).toHaveCount(0);

		const tabs = page.getByRole("tablist", { name: "Agent sections" });
		await expect(tabs.getByRole("tab", { name: "Cohorts" })).toHaveAttribute(
			"aria-selected",
			"true"
		);
		await expect(
			tabs.getByRole("tab", { name: "Experiments" })
		).toHaveAttribute("href", `/agents/${AGENT_ID}/experiments`);

		await header.getByRole("button", { name: "Agent actions" }).click();
		await page.getByRole("menuitem", { name: "Delete agent" }).click();
		await expect(
			page.getByRole("alertdialog", { name: "Delete weather-agent?" })
		).toBeVisible();
	});

	test("a page below a tab names the tab in its trail", async ({ page }) => {
		await page.goto(`/agents/${AGENT_ID}/experiments/new`);
		const header = page.locator("header").first();

		await expect(
			header.getByRole("link", { name: "Experiments", exact: true })
		).toHaveAttribute("href", `/agents/${AGENT_ID}/experiments`);
		await expect(header.getByText("New", { exact: true })).toBeVisible();
		// A page with its own chrome stays out of the agent frame.
		await expect(
			page.getByRole("tablist", { name: "Agent sections" })
		).toHaveCount(0);
	});
});
