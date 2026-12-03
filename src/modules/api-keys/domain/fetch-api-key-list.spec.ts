import { describe, expect, it } from "vitest";

import { createMockKitaruApiClient } from "@zenml/shared-kitaru/api/fixtures/create-mock-kitaru-api-client";

import { fetchApiKeyList } from "./fetch-api-key-list";

function pageResponse(nextCursor: string | null) {
	return {
		data: {
			items: [
				{
					id: "key-1",
					name: "ci",
					owner_id: "owner-1",
					active: true,
					created: "2026-01-01T00:00:00Z",
					updated: "2026-01-01T00:00:00Z",
					last_used: null,
				},
			],
			next_cursor: nextCursor,
		},
		response: new Response(null, { status: 200 }),
	};
}

describe("fetchApiKeyList", () => {
	it("forwards the cursor and exposes the next one", async () => {
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue(pageResponse("cursor-2"));

		const result = await fetchApiKeyList(
			{ cursor: "cursor-1" },
			{ kitaruApiClient }
		);

		expect(kitaruApiClient.GET).toHaveBeenCalledWith("/api/v1/api-keys", {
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
		expect(result.items).toHaveLength(1);
		expect(result.items[0].lastUsedAt).toBeUndefined();
	});

	it("sends a name as a contains filter", async () => {
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue(pageResponse(null));

		await fetchApiKeyList({ name: "ci" }, { kitaruApiClient });

		expect(kitaruApiClient.GET).toHaveBeenCalledWith("/api/v1/api-keys", {
			params: {
				query: expect.objectContaining({
					filter: { field: "name", op: "contains", value: "ci" },
				}),
			},
		});
	});

	it("drops a null next_cursor on the last page", async () => {
		const kitaruApiClient = createMockKitaruApiClient();
		kitaruApiClient.GET.mockResolvedValue(pageResponse(null));

		const result = await fetchApiKeyList({}, { kitaruApiClient });

		expect(result.nextCursor).toBeUndefined();
	});
});
