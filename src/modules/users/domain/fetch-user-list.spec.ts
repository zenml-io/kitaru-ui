import { describe, expect, it } from "vitest";

import { createMockKitaruApiClient } from "@zenml/shared-kitaru/api/fixtures/create-mock-kitaru-api-client";

import { fetchUserList } from "./fetch-user-list";

function pageResponse(nextCursor: string | null) {
	return {
		data: {
			items: [
				{
					id: "account-1",
					name: "ada",
					email: null,
					is_service_account: false,
					active: true,
					metadata: {},
					created: "2026-01-01T00:00:00Z",
					updated: "2026-01-01T00:00:00Z",
				},
			],
			next_cursor: nextCursor,
		},
		response: new Response(null, { status: 200 }),
	};
}

describe("fetchUserList", () => {
	it("forwards the cursor and exposes the next one", async () => {
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue(pageResponse("cursor-2"));

		const result = await fetchUserList(
			{ cursor: "cursor-1" },
			{ kitaruApiClient }
		);

		expect(kitaruApiClient.GET).toHaveBeenCalledWith("/api/v1/accounts", {
			params: {
				query: {
					filter: undefined,
					cursor: "cursor-1",
					size: 50,
					sort: undefined,
				},
			},
		});
		expect(result.nextCursor).toBe("cursor-2");
		expect(result.items).toEqual([
			expect.objectContaining({ id: "account-1", name: "ada", isActive: true }),
		]);
	});

	it("drops a null next_cursor on the last page", async () => {
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue(pageResponse(null));

		const result = await fetchUserList({}, { kitaruApiClient });

		expect(result.nextCursor).toBeUndefined();
	});

	it("searches names server-side so paging does not hide matches", async () => {
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue(pageResponse(null));

		await fetchUserList({ name: "ad" }, { kitaruApiClient });

		expect(kitaruApiClient.GET).toHaveBeenCalledWith(
			"/api/v1/accounts",
			expect.objectContaining({
				params: expect.objectContaining({
					query: expect.objectContaining({
						filter: { field: "name", op: "contains", value: "ad" },
					}),
				}),
			})
		);
	});
});
