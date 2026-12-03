import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

// The page the CLI's login link opens: a signed-out developer signs in and
// lands back on it, authorizes the device, and is told to return to the
// terminal. A link missing its code, or with a code the server doesn't know,
// gets a state page instead.

const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const DEVICE_ID = "0198f2c1-4444-7f10-9c22-6b1d8e4a5f44";
const USER_CODE = "a1b2c3d4";
const created = "2026-08-18T09:00:00";
const emptyPage = { items: [], total: 0, next_cursor: null };
const verifyUrl = `/devices/verify?device_id=${DEVICE_ID}&user_code=${USER_CODE}`;

const device = {
	id: DEVICE_ID,
	created,
	updated: created,
	client_version: "0.4.0",
	expires: null,
	hostname: "acme-mbp.local",
	ip_address: "203.0.113.42",
	last_login: null,
	locked: false,
	os: "macOS 15.1",
	python_version: "3.12.4",
	status: "pending" as const,
	trusted: false,
};

function token() {
	return `e30.${Buffer.from(JSON.stringify({ sub: `account:${ACCOUNT_ID}` })).toString("base64")}.mock`;
}

async function signIn(page: Page) {
	await page.addInitScript(
		([accountId]) => {
			localStorage.setItem(
				"kitaru.local-storage.access-token",
				`e30.${btoa(JSON.stringify({ sub: `account:${accountId}` }))}.mock`
			);
		},
		[ACCOUNT_ID]
	);
}

test.beforeEach(async ({ mockApi }) => {
	await mockApi({
		"/api/v1/info": { get: { version: "1.2.3", auth_scheme: "local" } },
		"/api/v1/accounts/me": {
			get: {
				created,
				updated: created,
				id: ACCOUNT_ID,
				name: "bart",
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
		"/api/v1/devices/{device_id}": {
			get: (request) =>
				request.pathParams.device_id === DEVICE_ID &&
				request.query.user_code === USER_CODE
					? device
					: { status: 404, body: { detail: "Device not found" } },
		},
		"/api/v1/devices/{device_id}/verify": {
			post: { ...device, status: "verified" as const },
		},
	});
});

test("a signed-out developer signs in and comes back to the verify link", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		"/api/v1/login": {
			post: { access_token: token(), token_type: "bearer", expires_in: 3600 },
		},
	});

	await page.goto(verifyUrl);
	await expect(page).toHaveURL(/\/login\?next=/);

	await page.getByLabel("Username").fill("bart");
	await page.getByLabel("Password").fill("password");
	await page.getByRole("button", { name: "Sign in" }).click();

	await expect(page).toHaveURL(
		new RegExp(
			`/devices/verify\\?device_id=${DEVICE_ID}&user_code=${USER_CODE}$`
		)
	);
	await expect(
		page.getByRole("heading", { name: "Authorize a new device" })
	).toBeVisible();
});

test.describe("signed in", () => {
	test.beforeEach(async ({ page }) => {
		await signIn(page);
	});

	test("shows the device on a standalone page and authorizes it", async ({
		page,
	}) => {
		await page.goto(verifyUrl);

		await expect(
			page.getByRole("heading", { name: "Authorize a new device" })
		).toBeVisible();
		await expect(page.getByRole("navigation")).toHaveCount(0);
		await expect(
			page.getByText("You are logging in from a new device.")
		).toBeVisible();
		for (const [label, value] of [
			["IP address", device.ip_address],
			["OS", device.os],
			["Hostname", device.hostname],
		] as const) {
			await expect(
				page.getByRole("term").filter({ hasText: new RegExp(`^${label}$`) })
			).toBeVisible();
			await expect(
				page.getByRole("definition").filter({ hasText: value })
			).toBeVisible();
		}

		const trust = page.getByRole("checkbox", { name: "Trust this device" });
		await expect(trust).toHaveAccessibleDescription(
			"We won't ask you again soon on this device."
		);
		await trust.click();
		await page.getByRole("button", { name: "Authorize device" }).click();

		const done = page.getByRole("status");
		await expect(
			done.getByRole("heading", { name: "Device verified" })
		).toBeVisible();
		await expect(
			done.getByText(
				"You can close this screen and return to your CLI, or continue to the Kitaru UI."
			)
		).toBeVisible();
		await expect(done.getByText(/Redirecting in \d+ seconds?…/)).toBeVisible();
		await expect(
			done.getByRole("button", { name: "Continue to home" })
		).toBeVisible();

		const verify = getRequests(page).find(
			(request) => request.template === "/api/v1/devices/{device_id}/verify"
		);
		expect(verify?.body).toEqual({ user_code: USER_CODE, trusted: true });
	});

	test("toasts a failed authorization and keeps the form", async ({
		page,
		mockApi,
	}) => {
		await mockApi({
			"/api/v1/devices/{device_id}/verify": {
				post: { status: 400, body: { detail: "Device expired" } },
			},
		});
		await page.goto(verifyUrl);
		await page.getByRole("button", { name: "Authorize device" }).click();

		await expect(page.getByText("Device expired")).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Authorize device" })
		).toBeEnabled();
	});

	test("a link without its user code gets a state page", async ({ page }) => {
		await page.goto(`/devices/verify?device_id=${DEVICE_ID}`);

		await expect(page.getByText("This link has no user code")).toBeVisible();
		await expect(
			page.getByText(
				"Open the full link from your terminal, or run the login command again."
			)
		).toBeVisible();
		expect(
			getRequests(page).some(
				(request) => request.template === "/api/v1/devices/{device_id}"
			)
		).toBe(false);
	});

	test("a code the server doesn't know gets a state page", async ({ page }) => {
		await page.goto(
			`/devices/verify?device_id=${DEVICE_ID}&user_code=wrong-code`
		);

		await expect(page.getByText("This user code isn't valid")).toBeVisible();
		await expect(
			page.getByText("The requested user code doesn't exist.")
		).toBeVisible();
	});
});
