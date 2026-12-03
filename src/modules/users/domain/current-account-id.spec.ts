import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAuthToken } from "@/shared/api/utils/auth-token";
import { getCurrentAccountId } from "./current-account-id";

vi.mock("@/shared/api/utils/auth-token", () => ({
	getAuthToken: vi.fn(),
}));

const getAuthTokenMock = vi.mocked(getAuthToken);

function tokenWithPayload(payload: unknown) {
	const segment = btoa(JSON.stringify(payload))
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replaceAll("=", "");
	return `header.${segment}.signature`;
}

describe("getCurrentAccountId", () => {
	beforeEach(() => {
		getAuthTokenMock.mockReset();
	});

	it("reads the account id out of the sub claim", () => {
		getAuthTokenMock.mockReturnValue(
			tokenWithPayload({ sub: "account:11111111-2222-3333-4444-555555555555" })
		);

		expect(getCurrentAccountId()).toBe("11111111-2222-3333-4444-555555555555");
	});

	it("returns undefined when the server issues no token", () => {
		getAuthTokenMock.mockReturnValue(undefined);

		expect(getCurrentAccountId()).toBeUndefined();
	});

	it("returns undefined for a token that is not a readable JWT", () => {
		getAuthTokenMock.mockReturnValue("not-a-jwt");

		expect(getCurrentAccountId()).toBeUndefined();
	});

	it("returns undefined when the payload segment is not valid JSON", () => {
		getAuthTokenMock.mockReturnValue("header.bm90LWpzb24.signature");

		expect(getCurrentAccountId()).toBeUndefined();
	});

	it("returns undefined when sub names a subject other than an account", () => {
		getAuthTokenMock.mockReturnValue(tokenWithPayload({ sub: "worker:abc" }));

		expect(getCurrentAccountId()).toBeUndefined();
	});

	it("returns undefined when sub is missing", () => {
		getAuthTokenMock.mockReturnValue(tokenWithPayload({ exp: 123 }));

		expect(getCurrentAccountId()).toBeUndefined();
	});

	it("returns undefined when sub is not a string", () => {
		getAuthTokenMock.mockReturnValue(
			tokenWithPayload({ sub: { id: "account:abc" } })
		);

		expect(getCurrentAccountId()).toBeUndefined();
	});

	it("returns undefined when the account prefix carries no id", () => {
		getAuthTokenMock.mockReturnValue(tokenWithPayload({ sub: "account:" }));

		expect(getCurrentAccountId()).toBeUndefined();
	});
});
