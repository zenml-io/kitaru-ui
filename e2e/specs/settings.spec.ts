import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

test.describe("settings api keys", () => {
	// The API keys list: a name search that lives in the URL and reaches the API,
	// a new key shown once, and the switch and menu that turn a key off or
	// delete it, each after a confirm.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const CI_ID = "0198f2c1-6666-7f10-9c22-6b1d8e4a5f36";

	const LAPTOP_ID = "0198f2c1-7777-7f10-9c22-6b1d8e4a5f37";

	const NEW_ID = "0198f2c1-8888-7f10-9c22-6b1d8e4a5f38";

	const created = "2026-08-18T09:00:00";

	const emptyPage = { items: [], next_cursor: null };

	const PLAINTEXT = "ktr_0123456789abcdef0123456789abcdef";

	const me = {
		created,
		updated: created,
		id: ACCOUNT_ID,
		name: "bart",
		email: "bart@zenml.io",
		is_service_account: false,
		is_admin: true,
		active: true,
		metadata: { finished_onboarding_survey: true },
	};

	function apiKey(
		id: string,
		name: string,
		lastUsed: string | null,
		active = true
	) {
		return {
			created,
			updated: created,
			id,
			name,
			owner_id: ACCOUNT_ID,
			active,
			last_used: lastUsed,
			last_rotated: null,
		};
	}

	const ci = apiKey(CI_ID, "ci-production", null);

	const laptop = apiKey(LAPTOP_ID, "laptop-bart", "2026-09-30T10:00:00", false);

	/** The filter a list request carried, if any. */
	function filterOf(query: Record<string, string>) {
		return query.filter ? JSON.parse(query.filter) : undefined;
	}

	test.beforeEach(async ({ page, mockApi }) => {
		await page.addInitScript((accountId) => {
			localStorage.setItem(
				"kitaru.local-storage.access-token",
				`e30.${btoa(JSON.stringify({ sub: `account:${accountId}` }))}.mock`
			);
		}, ACCOUNT_ID);
		await mockApi({
			"/api/v1/info": { get: { version: "1.2.3", auth_scheme: "local" } },
			"/api/v1/accounts/me": { get: me },
			"/api/v1/accounts": { get: emptyPage },
			"/api/v1/agents": { get: emptyPage },
			"/api/v1/evaluators": { get: emptyPage },
			"/api/v1/workers": { get: emptyPage },
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/tasks": { get: emptyPage },
			"/api/v1/api-keys": {
				get: ({ query }) => {
					const filter = filterOf(query);
					const items = [ci, laptop].filter(
						(key) => !filter || key.name.includes(filter.value)
					);
					return { items, next_cursor: null };
				},
			},
		});
	});

	test("the search lives in the URL and reaches the API", async ({ page }) => {
		await page.goto("/settings/api-keys");
		const table = page.getByRole("table");
		await expect(table.getByText("laptop-bart")).toBeVisible();

		await page.getByRole("textbox", { name: "Search keys" }).fill("ci");

		await expect(page).toHaveURL(/[?&]name=ci(&|$)/);
		await expect(table.getByText("laptop-bart")).toHaveCount(0);
		await expect(table.getByText("ci-production")).toBeVisible();
		expect(
			getRequests(page).some(
				(request) =>
					request.template === "/api/v1/api-keys" &&
					request.method === "get" &&
					filterOf(request.query)?.field === "name" &&
					filterOf(request.query)?.op === "contains" &&
					filterOf(request.query)?.value === "ci"
			)
		).toBe(true);

		await page.getByRole("textbox", { name: "Search keys" }).fill("zzz");
		await expect(page.getByText("No keys match your search.")).toBeVisible();
		await page.getByRole("button", { name: "Clear search" }).click();
		await expect(page).not.toHaveURL(/name=/);
		await expect(
			page.getByRole("textbox", { name: "Search keys" })
		).toHaveValue("");
	});

	test("a search in the URL fills the field and filters the first load", async ({
		page,
	}) => {
		await page.goto("/settings/api-keys?name=laptop");

		await expect(
			page.getByRole("textbox", { name: "Search keys" })
		).toHaveValue("laptop");
		await expect(
			page.getByRole("table").getByText("laptop-bart")
		).toBeVisible();
		await expect(
			page.getByRole("table").getByText("ci-production")
		).toHaveCount(0);
	});

	test("an empty workspace says how to start", async ({ page, mockApi }) => {
		await mockApi({ "/api/v1/api-keys": { get: emptyPage } });
		await page.goto("/settings/api-keys");

		await expect(page.getByText("No API keys yet.")).toBeVisible();
		await expect(
			page.getByText("Create one to connect a client to this workspace.")
		).toBeVisible();
	});

	test("creating a key shows it once, with an example", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			"/api/v1/api-keys": {
				post: { ...apiKey(NEW_ID, "replay-workers", null), key: PLAINTEXT },
			},
		});
		await page.goto("/settings/api-keys");

		await page.getByRole("button", { name: "Create API key" }).click();
		const dialog = page.getByRole("dialog", { name: "Create API key" });
		await dialog.getByLabel("Name").fill("replay-workers");
		await dialog.getByRole("button", { name: "Create API key" }).click();

		const created = page.getByRole("dialog", { name: "API key created" });
		await expect(created.getByText(PLAINTEXT)).toBeVisible();
		await expect(
			created.getByText(
				"This key can't be shown again. Copy it now and keep it private."
			)
		).toBeVisible();
		await expect(
			created.getByText(
				'curl -H "Authorization: Bearer ktr_0123…cdef" $KITARU_SERVER_URL'
			)
		).toBeVisible();
		await expect(created.getByText("kitaru login")).toHaveCount(0);
		expect(
			getRequests(page).find(
				(request) =>
					request.template === "/api/v1/api-keys" && request.method === "post"
			)?.body
		).toEqual({ name: "replay-workers" });

		await created.getByRole("button", { name: "Done" }).click();
		await expect(created).toBeHidden();
	});

	test("turning a key off asks first; turning it back on doesn't", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			"/api/v1/api-keys/{api_key_id}": {
				patch: ci,
			},
		});
		await page.goto("/settings/api-keys");

		await page.getByRole("switch", { name: "ci-production active" }).click();
		const confirm = page.getByRole("alertdialog", {
			name: "Deactivate ci-production?",
		});
		await expect(
			confirm.getByText(
				"Clients using it can't connect until you turn it back on."
			)
		).toBeVisible();
		await confirm.getByRole("button", { name: "Deactivate" }).click();
		await expect(confirm).toBeHidden();

		const patches = () =>
			getRequests(page).filter(
				(request) =>
					request.template === "/api/v1/api-keys/{api_key_id}" &&
					request.method === "patch"
			);
		expect(patches()[0]?.pathParams.api_key_id).toBe(CI_ID);
		expect(patches()[0]?.body).toEqual({ active: false });

		await page.getByRole("switch", { name: "laptop-bart active" }).click();
		await expect.poll(() => patches().length).toBe(2);
		await expect(page.getByRole("alertdialog")).toHaveCount(0);
		expect(patches()[1]?.pathParams.api_key_id).toBe(LAPTOP_ID);
		expect(patches()[1]?.body).toEqual({ active: true });
	});

	test("deleting a key confirms, then says so", async ({ page, mockApi }) => {
		await mockApi({
			"/api/v1/api-keys/{api_key_id}": { delete: { status: 204 } },
		});
		await page.goto("/settings/api-keys");

		const row = page.getByRole("row").filter({ hasText: "laptop-bart" });
		await row.hover();
		await row.getByRole("button", { name: "More for laptop-bart" }).click();
		await page.getByRole("menuitem", { name: "Delete" }).click();

		const confirm = page.getByRole("alertdialog", {
			name: "Delete laptop-bart?",
		});
		await expect(
			confirm.getByText(
				"Clients using it lose access right away. This can't be undone."
			)
		).toBeVisible();
		await confirm.getByLabel("Type DELETE to confirm").fill("DELETE");
		await confirm.getByRole("button", { name: "Delete API key" }).click();

		await expect(page.getByText("Deleted laptop-bart")).toBeVisible();
		expect(
			getRequests(page).find(
				(request) =>
					request.template === "/api/v1/api-keys/{api_key_id}" &&
					request.method === "delete"
			)?.pathParams.api_key_id
		).toBe(LAPTOP_ID);
	});

	test("the settings nav marks the page in view as you move between pages", async ({
		page,
	}) => {
		await page.goto("/settings/api-keys");
		const nav = page.getByRole("navigation", { name: "Settings" });
		const apiKeys = nav.getByRole("link", { name: "API keys" });
		const profile = nav.getByRole("link", { name: "Profile" });
		await expect(apiKeys).toHaveClass(/font-medium/);

		await profile.click();
		await expect(page).toHaveURL(/\/settings\/profile$/);
		await expect(profile).toHaveClass(/font-medium/);
		await expect(apiKeys).not.toHaveClass(/font-medium/);
	});
});

test.describe("settings members", () => {
	// The members list: who is in the workspace and whether they finished signing
	// up, a name search that reaches the API, and an invite that hands back the
	// link the new member signs up with.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const MIRA_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f34";

	const NEW_ID = "0198f2c1-5555-7f10-9c22-6b1d8e4a5f35";

	const created = "2026-08-18T09:00:00";

	const emptyPage = { items: [], next_cursor: null };

	function account(id: string, name: string, active: boolean) {
		return {
			created,
			updated: created,
			id,
			name,
			email: null,
			is_service_account: false,
			is_admin: false,
			active,
			metadata: { finished_onboarding_survey: true },
		};
	}

	const me = account(ACCOUNT_ID, "bart", true);

	const mira = account(MIRA_ID, "mira", false);

	/** The name a list request filtered on, if any. */
	function filterOf(query: Record<string, string>) {
		return query.filter ? JSON.parse(query.filter) : undefined;
	}

	test.beforeEach(async ({ page, mockApi }) => {
		await page.addInitScript((accountId) => {
			localStorage.setItem(
				"kitaru.local-storage.access-token",
				`e30.${btoa(JSON.stringify({ sub: `account:${accountId}` }))}.mock`
			);
		}, ACCOUNT_ID);
		await mockApi({
			"/api/v1/info": { get: { version: "1.2.3", auth_scheme: "local" } },
			"/api/v1/accounts/me": { get: me },
			"/api/v1/accounts": {
				get: ({ query }) => {
					const filter = filterOf(query);
					const items = [me, mira].filter(
						(member) => !filter || member.name.includes(filter.value)
					);
					return { items, next_cursor: null };
				},
			},
			"/api/v1/agents": { get: emptyPage },
			"/api/v1/evaluators": { get: emptyPage },
			"/api/v1/workers": { get: emptyPage },
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/tasks": { get: emptyPage },
		});
	});

	test("lists members with their status and marks the signed-in one", async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto("/settings/members");

		await expect(
			page.getByRole("heading", { level: 2, name: "Members" })
		).toBeVisible();
		const nav = page.getByRole("navigation", { name: "Settings" });
		await expect(nav.getByRole("link", { name: "Members" })).toHaveAttribute(
			"aria-current",
			"page"
		);

		const bartRow = page.getByRole("row").filter({ hasText: "bart" });
		await expect(bartRow.getByText("You", { exact: true })).toBeVisible();
		await expect(bartRow.getByText("Active", { exact: true })).toBeVisible();
		await expect(
			bartRow.getByRole("button", { name: "More for bart" })
		).toHaveCount(0);

		const miraRow = page.getByRole("row").filter({ hasText: "mira" });
		await expect(miraRow.getByText("Inactive", { exact: true })).toBeVisible();
		await expect(miraRow.getByText("You", { exact: true })).toHaveCount(0);
	});

	test("the search narrows the list on the server", async ({ page }) => {
		await page.goto("/settings/members");
		const table = page.getByRole("table");
		await expect(table.getByText("mira", { exact: true })).toBeVisible();

		await page.getByRole("textbox", { name: "Search members" }).fill("bar");

		await expect(table.getByText("mira", { exact: true })).toHaveCount(0);
		await expect(table.getByText("bart", { exact: true })).toBeVisible();
		expect(
			getRequests(page).some(
				(request) =>
					request.template === "/api/v1/accounts" &&
					filterOf(request.query)?.value === "bar"
			)
		).toBe(true);

		await page.getByRole("textbox", { name: "Search members" }).fill("zzz");
		await expect(page.getByText("No members match your search.")).toBeVisible();
	});

	test("an invite shows the link the new member signs up with", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			"/api/v1/users": {
				post: {
					...account(NEW_ID, "john", false),
					activation_token: "7c1e9a",
				},
			},
		});
		await page.goto("/settings/members");

		await page.getByRole("button", { name: "Invite" }).click();
		const dialog = page.getByRole("dialog", { name: "Invite a new member" });
		await expect(
			dialog.getByText("Send an invitation to join Kitaru.")
		).toBeVisible();

		await dialog.getByRole("button", { name: "Invite" }).click();
		await expect(dialog.getByText("Enter a username.")).toBeVisible();

		await dialog.getByLabel("Username").fill("john");
		await dialog.getByLabel("Email (optional)").fill("john@example.com");
		await dialog.getByRole("button", { name: "Invite" }).click();

		await expect(
			dialog.getByText(
				"Invited john. Share this link so they can finish signing up."
			)
		).toBeVisible();
		await expect(
			dialog.getByText(`/activate-user?user=${NEW_ID}&token=7c1e9a`)
		).toBeVisible();
		const invite = getRequests(page).find(
			(request) => request.template === "/api/v1/users"
		);
		expect(invite?.body).toMatchObject({
			name: "john",
			email: "john@example.com",
		});

		await dialog.getByRole("button", { name: "Done" }).click();
		await expect(dialog).toBeHidden();
	});
});

test.describe("settings profile", () => {
	// The profile shows the signed-in account read-only; the password is the one
	// thing it changes, through a dialog.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const created = "2026-08-18T09:00:00";

	const emptyPage = { items: [], total: 0, next_cursor: null };

	const account = {
		created,
		updated: created,
		id: ACCOUNT_ID,
		name: "bart",
		email: "bart@zenml.io",
		is_service_account: false,
		is_admin: true,
		active: true,
		metadata: { finished_onboarding_survey: true },
	};

	test.beforeEach(async ({ page, mockApi }) => {
		await page.addInitScript((accountId) => {
			localStorage.setItem(
				"kitaru.local-storage.access-token",
				`e30.${btoa(JSON.stringify({ sub: `account:${accountId}` }))}.mock`
			);
		}, ACCOUNT_ID);
		await mockApi({
			"/api/v1/info": { get: { version: "1.2.3", auth_scheme: "local" } },
			"/api/v1/accounts/me": { get: account },
			"/api/v1/accounts": { get: emptyPage },
			"/api/v1/agents": { get: emptyPage },
			"/api/v1/evaluators": { get: emptyPage },
			"/api/v1/workers": { get: emptyPage },
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/tasks": { get: emptyPage },
			"/api/v1/users/{account_id}": { patch: account },
		});
	});

	test("shows the account read-only, with no actions it lacks", async ({
		page,
	}) => {
		await page.goto("/settings/profile");

		await expect(
			page.getByRole("heading", { level: 2, name: "Profile" })
		).toBeVisible();
		await expect(page.getByText("B", { exact: true })).toBeVisible();
		await expect(page.getByText("bart", { exact: true })).toBeVisible();
		await expect(page.getByText("bart@zenml.io")).toBeVisible();
		// The settings nav's filter is the page's only text field.
		await expect(page.getByRole("textbox")).toHaveAccessibleName(
			"Filter settings"
		);
		for (const missing of ["Log out", "Upload", "Change email"]) {
			await expect(page.getByRole("button", { name: missing })).toHaveCount(0);
		}
	});

	test("changes the password through the dialog", async ({ page }) => {
		await page.goto("/settings/profile");
		await page.getByRole("button", { name: "Change password" }).click();

		const dialog = page.getByRole("dialog", { name: "Change password" });
		const submit = dialog.getByRole("button", { name: "Change password" });
		const current = dialog.getByLabel("Current password");
		const next = dialog.getByLabel("New password", { exact: true });
		const confirm = dialog.getByLabel("Confirm new password");

		// No errors before the first submit, and submit stays enabled.
		await expect(dialog.getByRole("alert")).toHaveCount(0);
		await expect(submit).toBeEnabled();

		await submit.click();
		await expect(current).toHaveAccessibleDescription(
			"Enter your current password."
		);
		await expect(current).toBeFocused();

		await current.fill("old-password");
		await next.fill("new-password");
		await confirm.fill("new-passw0rd");
		await submit.click();
		await expect(confirm).toHaveAccessibleDescription(
			"Passwords do not match."
		);

		await confirm.fill("new-password");
		await expect(dialog.getByRole("alert")).toHaveCount(0);
		await submit.click();

		await expect(dialog).toBeHidden();
		await expect(page.getByText("Password changed")).toBeVisible();
		const patch = getRequests(page).find(
			(request) =>
				request.template === "/api/v1/users/{account_id}" &&
				request.method === "patch"
		);
		expect(patch?.pathParams.account_id).toBe(ACCOUNT_ID);
		expect(patch?.body).toEqual({
			old_password: "old-password",
			password: "new-password",
		});
	});

	test("shows a rejected change in the dialog and keeps its values", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			"/api/v1/users/{account_id}": {
				patch: { status: 403, body: { detail: "Current password is wrong" } },
			},
		});
		await page.goto("/settings/profile");
		await page.getByRole("button", { name: "Change password" }).click();
		const dialog = page.getByRole("dialog", { name: "Change password" });
		await dialog.getByLabel("Current password").fill("wrong");
		await dialog
			.getByLabel("New password", { exact: true })
			.fill("new-password");
		await dialog.getByLabel("Confirm new password").fill("new-password");
		await dialog.getByRole("button", { name: "Change password" }).click();

		await expect(dialog.getByRole("alert")).toHaveText(
			"Current password is wrong"
		);
		await expect(dialog).toBeVisible();
		await expect(dialog.getByLabel("Current password")).toHaveValue("wrong");
	});
});

test.describe("settings secrets", () => {
	// The list searches the loaded page and opens a secret. The detail page masks
	// every value and edits the keys in a dialog that keeps the name.

	const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";

	const SECRET_ID = "5e1d07aa-1111-4000-8000-000000000001";

	const OTHER_ID = "9a3c42bb-2222-4000-8000-000000000002";

	const created = "2026-10-02T14:20:00";

	const stamps = { created, updated: created };

	const emptyPage = { items: [], next_cursor: null };

	const secret = {
		...stamps,
		id: SECRET_ID,
		name: "policy-service",
		type: null,
		owner_id: ACCOUNT_ID,
	};

	const other = { ...secret, id: OTHER_ID, name: "stripe-billing" };

	const values = {
		base_url: "https://policies.internal.acme.com",
		api_token: "pst_4f9a2c7e81b3d6054a1f",
	};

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
			"/api/v1/jobs": { get: emptyPage },
			"/api/v1/secrets": {
				get: { items: [secret, other], next_cursor: null },
				post: { ...secret, id: OTHER_ID, name: "new-secret" },
			},
			"/api/v1/secrets/{secret_id}": {
				get: { ...secret, values },
				patch: secret,
				delete: { status: 204 },
			},
		});
	});

	test("the list searches the loaded page and links each secret", async ({
		page,
	}) => {
		await page.goto("/settings/secrets");

		await expect(
			page.getByRole("heading", { level: 2, name: "Secrets" })
		).toBeVisible();
		await expect(
			page.getByRole("link", { name: "Open secret policy-service" })
		).toHaveAttribute("href", `/settings/secrets/${SECRET_ID}`);

		await page.getByRole("textbox", { name: "Search secrets" }).fill("stripe");
		await expect(page.getByText("policy-service", { exact: true })).toHaveCount(
			0
		);
		await expect(
			page.getByText("stripe-billing", { exact: true })
		).toBeVisible();

		await page.getByRole("textbox", { name: "Search secrets" }).fill("nothing");
		await expect(page.getByText("No secrets match your search.")).toBeVisible();
		await page.getByRole("button", { name: "Clear search" }).click();
		await expect(
			page.getByText("policy-service", { exact: true })
		).toBeVisible();
	});

	test("creates a secret from the list", async ({ page }) => {
		await page.goto("/settings/secrets");
		await page.getByRole("button", { name: "New secret" }).click();

		const dialog = page.getByRole("dialog", { name: "New secret" });
		await dialog.getByLabel("Secret name").fill("new-secret");
		await dialog.getByRole("textbox", { name: "Key" }).fill("token");
		await dialog.getByLabel("Value", { exact: true }).fill("abc");
		await dialog.getByRole("button", { name: "Create secret" }).click();

		await expect(page.getByText("Created new-secret")).toBeVisible();
		await expect(dialog).toHaveCount(0);
		const post = getRequests(page).find(
			(request) =>
				request.method === "post" && request.template === "/api/v1/secrets"
		);
		expect(post?.body).toEqual({
			name: "new-secret",
			values: { token: "abc" },
		});
	});

	test("edits a secret's keys, keeping its name", async ({ page }) => {
		await page.goto(`/settings/secrets/${SECRET_ID}`);
		await page.getByRole("button", { name: "Edit keys" }).click();

		const dialog = page.getByRole("dialog", { name: "Edit keys" });
		await expect(dialog.getByLabel("Secret name")).toHaveValue(
			"policy-service"
		);
		await expect(dialog.getByLabel("Secret name")).toHaveAttribute(
			"readonly",
			""
		);
		await expect(dialog.getByText("A secret keeps its name.")).toBeVisible();

		await dialog.getByRole("button", { name: "Remove base_url" }).click();
		await dialog.getByRole("button", { name: "Save secret" }).click();

		await expect(page.getByText("Saved policy-service")).toBeVisible();
		const patch = getRequests(page).find(
			(request) => request.method === "patch"
		);
		expect(patch?.body).toEqual({
			values: { api_token: "pst_4f9a2c7e81b3d6054a1f" },
		});
	});

	test("deletes a secret from its page and returns to the list", async ({
		page,
	}) => {
		await page.goto(`/settings/secrets/${SECRET_ID}`);
		await page.getByRole("button", { name: "Delete secret" }).click();

		const dialog = page.getByRole("alertdialog", {
			name: "Delete policy-service?",
		});
		await dialog.getByLabel("Type DELETE to confirm").fill("DELETE");
		await dialog.getByRole("button", { name: "Delete secret" }).click();

		await expect(page.getByText("Deleted policy-service")).toBeVisible();
		await expect(page).toHaveURL(/\/settings\/secrets$/);
	});
});
