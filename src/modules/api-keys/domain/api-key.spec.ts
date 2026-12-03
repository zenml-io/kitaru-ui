import { describe, expect, it } from "vitest";

import { apiKeyFromApiToDomain } from "./api-key";

describe("apiKeyFromApiToDomain", () => {
	it("maps every field", () => {
		const result = apiKeyFromApiToDomain({
			id: "aaaa",
			name: "my-key",
			owner_id: "owner-1",
			active: true,
			created: "2026-01-01T00:00:00Z",
			updated: "2026-01-02T00:00:00Z",
			last_used: "2026-02-01T00:00:00Z",
			last_rotated: null,
		});

		expect(result).toMatchObject({
			id: "aaaa",
			name: "my-key",
			ownerId: "owner-1",
			active: true,
		});
		expect(result.lastUsedAt?.toISOString()).toBe("2026-02-01T00:00:00.000Z");
		expect(result.createdAt.toISOString()).toBe("2026-01-01T00:00:00.000Z");
		expect(result.updatedAt.toISOString()).toBe("2026-01-02T00:00:00.000Z");
	});

	it("maps a never-used key to an undefined lastUsedAt", () => {
		const result = apiKeyFromApiToDomain({
			id: "bbb",
			name: "bare",
			owner_id: "owner-1",
			active: false,
			created: "2026-01-01T00:00:00Z",
			updated: "2026-01-01T00:00:00Z",
			last_used: null,
			last_rotated: null,
		});

		expect(result.lastUsedAt).toBeUndefined();
		expect(result.active).toBe(false);
	});
});
