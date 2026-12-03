import { expect, test } from "../fixtures/test";
import { getRequests } from "../helpers/mock-api";

// The first agent page and the New agent dialog: connect a trace provider,
// import into a new agent, or hand the repo a prompt.

const ACCOUNT_ID = "0198f2c1-3333-7f10-9c22-6b1d8e4a5f33";
const AGENT_ID = "0198f2c1-cccc-7f10-9c22-6b1d8e4a5f03";
const stamps = {
	created: "2026-09-08T10:00:00Z",
	updated: "2026-09-08T10:00:00Z",
};
const emptyPage = { items: [], next_cursor: null };

const connection = {
	...stamps,
	id: "conn-1",
	name: "langfuse",
	provider: "langfuse",
	env: { LANGFUSE_BASE_URL: "https://cloud.langfuse.com" },
	secret_id: "secret-1",
	secret_keys: ["LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY"],
	default: true,
	owner_id: ACCOUNT_ID,
};

const agent = {
	...stamps,
	id: AGENT_ID,
	name: "support-agent",
	owner_id: ACCOUNT_ID,
	description: null,
	latest_version: 0,
};

const startedImport = {
	...stamps,
	id: "import-1",
	owner_id: ACCOUNT_ID,
	agent_id: AGENT_ID,
	agent_version_id: null,
	importer_version_id: "iv-1",
	connection_id: "conn-1",
	job_id: null,
	source: { type: "api", query: {} },
	params: {},
	evaluators: [],
	analyzers: [],
	stats: { created: 0, skipped: 0, failed: 0, failures: [] },
	error: null,
};

function baseMocks(agents: (typeof agent)[]) {
	return {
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
				metadata: {
					finished_onboarding_survey: true,
					trace_provider: "langfuse",
				},
			},
		},
		"/api/v1/accounts": { get: emptyPage },
		"/api/v1/tasks": { get: emptyPage },
		"/api/v1/workers": { get: emptyPage },
		"/api/v1/agents": { get: { items: agents, next_cursor: null } },
	} as const;
}

test("a workspace without agents connects a provider and imports into a new agent", async ({
	page,
	mockApi,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	let connections: (typeof connection)[] = [];
	await mockApi({
		...baseMocks([]),
		"/api/v1/connections": {
			get: () => ({ items: connections, next_cursor: null }),
			post: () => {
				connections = [connection];
				return { status: 201, body: connection };
			},
		},
		"/api/v1/agents": {
			get: emptyPage,
			post: { status: 201, body: agent },
		},
		"/api/v1/imports": {
			get: emptyPage,
			post: { status: 201, body: startedImport },
		},
	});

	await page.goto("/agents");
	await expect(
		page.getByRole("heading", {
			name: "Your workspace is ready for its first agent",
		})
	).toBeVisible();
	await expect(
		page.getByRole("tab", { name: "Import traces" })
	).toHaveAttribute("aria-selected", "true");

	// Validation runs on submit, and nothing is sent until the form is valid.
	await page.getByRole("button", { name: "Save connection" }).click();
	await expect(page.getByText(/Enter the public key/)).toBeVisible();
	await expect(page.getByLabel("Public key")).toBeFocused();
	expect(
		getRequests(page).filter(
			(request) =>
				request.template === "/api/v1/connections" && request.method === "post"
		)
	).toHaveLength(0);

	await page.getByLabel("Public key").fill("pk-lf-1");
	await page.getByLabel("Secret key").fill("sk-lf-1");
	await page.getByRole("button", { name: "Save connection" }).click();
	await expect(page.getByText("Langfuse connected")).toBeVisible();
	const saved = getRequests(page).find(
		(request) =>
			request.template === "/api/v1/connections" && request.method === "post"
	);
	expect(saved?.body).toMatchObject({ provider: "langfuse" });

	await page.getByRole("button", { name: "Import & analyze" }).click();
	await expect(
		page.getByText("Name the agent these traces belong to")
	).toBeVisible();
	await page.getByLabel("Agent name").fill("support-agent");
	await page.getByRole("button", { name: "Import & analyze" }).click();

	await expect(page).toHaveURL(new RegExp(`/agents/${AGENT_ID}/insights`));
	const created = getRequests(page).find(
		(request) =>
			request.template === "/api/v1/agents" && request.method === "post"
	);
	expect(created?.body).toMatchObject({ name: "support-agent" });
	expect(
		getRequests(page).some(
			(request) =>
				request.template === "/api/v1/imports" && request.method === "post"
		)
	).toBe(true);
	expect(errors).toEqual([]);
});

test("the repo path hands over a prompt and watches for the agent", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...baseMocks([]),
		"/api/v1/connections": { get: emptyPage },
	});

	await page.goto("/agents");
	await page.getByRole("tab", { name: "From your repo" }).click();
	await expect(page.getByText("This prompt is built for")).toBeVisible();
	await expect(page.getByRole("button", { name: /Copy/ })).toBeVisible();
	await expect(
		page.getByText("Watching for a registered agent…")
	).toBeVisible();
});

test("New agent opens both ways, and Cancel closes it", async ({
	page,
	mockApi,
}) => {
	await mockApi({
		...baseMocks([agent]),
		"/api/v1/connections": { get: { items: [connection], next_cursor: null } },
	});

	await page.goto("/agents");
	await page.getByRole("button", { name: "New agent" }).click();
	const dialog = page.getByRole("dialog", { name: "New agent" });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByText("Langfuse connected")).toBeVisible();
	await expect(dialog.getByLabel("Agent name")).toBeVisible();

	await dialog.getByRole("tab", { name: "From your repo" }).click();
	await expect(dialog.getByText("This prompt is built for")).toBeVisible();
	await expect(
		dialog.getByText("Watching for a registered agent…")
	).toHaveCount(0);

	await dialog.getByRole("tab", { name: "Import traces" }).click();
	await dialog.getByRole("button", { name: "Cancel" }).click();
	await expect(dialog).toHaveCount(0);
});
