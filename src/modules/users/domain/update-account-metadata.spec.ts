import { describe, expect, it } from "vitest";

import { createMockKitaruApiClient } from "@zenml/shared-kitaru/api/fixtures/create-mock-kitaru-api-client";

import { updateAccountMetadata } from "./update-account-metadata";

describe("updateAccountMetadata", () => {
	it("updates the user identified by the current account", async () => {
		const account = {
			id: "11111111-2222-3333-4444-555555555555",
			name: "ada",
			email: "ada@example.com",
			is_service_account: false,
			is_admin: false,
			active: true,
			metadata: { finished_onboarding_survey: true },
			created: "2024-01-02T03:04:05Z",
			updated: "2024-01-02T03:04:05Z",
		};
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.PATCH.mockResolvedValue({ data: account });

		await updateAccountMetadata(account.id, account.metadata, {
			kitaruApiClient,
		});

		expect(kitaruApiClient.PATCH).toHaveBeenCalledWith(
			"/api/v1/users/{account_id}",
			{
				params: { path: { account_id: account.id } },
				body: { metadata: account.metadata },
			}
		);
	});
});
