import { expect, test } from "../fixtures/test";

// The shell every signed-in page shares: the rail reaches each workspace-wide
// list, says which one is open, and keeps the account menu at its foot; the
// header names the page.

const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const created = "2026-08-18T09:00:00";
const emptyPage = { items: [], total: 0, next_cursor: null };

test.beforeEach(async ({ mockApi }) => {
	await mockApi({
		"/api/v1/info": { get: { version: "1.2.3", auth_scheme: "none" } },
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
		"/api/v1/accounts": { get: emptyPage },
		"/api/v1/agents": { get: emptyPage },
		"/api/v1/evaluators": { get: emptyPage },
		"/api/v1/workers": { get: emptyPage },
		"/api/v1/jobs": { get: emptyPage },
		"/api/v1/tasks": { get: emptyPage },
	});
});

test("the rail reaches every list, marks the open one, and the header names it", async ({
	page,
}) => {
	await page.goto("/agents");
	const rail = page.getByRole("navigation").first();
	const header = page.locator("header").first();

	for (const [label, path] of [
		["Evaluators", "/evaluators"],
		["Workers", "/workers"],
		["Jobs", "/jobs"],
		["Agents", "/agents"],
	] as const) {
		await rail.getByRole("link", { name: label, exact: true }).click();
		await expect(page).toHaveURL(new RegExp(`${path}$`));
		await expect(
			rail.getByRole("link", { name: label, exact: true })
		).toHaveAttribute("aria-current", "page");
		await expect(header.getByText(label, { exact: true })).toBeVisible();
	}
});

test("the account menu keeps every item the navbar had", async ({ page }) => {
	await page.goto("/agents");
	await page.getByRole("button", { name: "User menu" }).click();
	const menu = page.getByRole("menu");

	for (const item of ["Profile", "Settings", "Sign out"]) {
		await expect(
			menu.getByRole("menuitem", { name: item, exact: true })
		).toBeVisible();
	}
	await expect(menu.getByText("Kitaru 1.2.3")).toBeVisible();

	await menu.getByRole("menuitem", { name: "Profile", exact: true }).click();
	await expect(page).toHaveURL(/\/settings\/profile$/);
	// Settings in the rail owns every settings page.
	await expect(
		page
			.getByRole("navigation")
			.first()
			.getByRole("link", { name: "Settings", exact: true })
	).toHaveAttribute("aria-current", "page");
});
