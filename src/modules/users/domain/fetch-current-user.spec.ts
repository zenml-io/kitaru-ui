import { describe, expect, it } from "vitest";

import { createMockKitaruApiClient } from "@zenml/shared-kitaru/api/fixtures/create-mock-kitaru-api-client";

import { fetchCurrentUser } from "./fetch-current-user";

describe("fetchCurrentUser", () => {
	it("requests the calling account directly", async () => {
		const account = {
			id: "11111111-2222-3333-4444-555555555555",
			name: "ada",
			email: "ada@example.com",
			is_service_account: false,
			is_admin: false,
			active: true,
			metadata: {},
			created: "2024-01-02T03:04:05Z",
			updated: "2024-01-02T03:04:05Z",
		};
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue({ data: account });

		await expect(fetchCurrentUser({ kitaruApiClient })).resolves.toMatchObject({
			id: account.id,
		});
		expect(kitaruApiClient.GET).toHaveBeenCalledWith("/api/v1/accounts/me");
	});
});
