import { describe, expect, it } from "vitest";
import { userQueryKeys } from "./user-queries";

describe("userQueryKeys", () => {
	it("keeps string scope as first segment in users root key", () => {
		expect(userQueryKeys.all("some-scope")).toEqual(["some-scope", "users"]);
	});

	it("carries the page filters in the list key so cursors do not collide", () => {
		expect(userQueryKeys.list("some-scope", { cursor: "cursor-2" })).toEqual([
			"some-scope",
			"users",
			"list",
			{ cursor: "cursor-2" },
		]);
	});

	it("keeps string scope as first segment in current-user key", () => {
		expect(userQueryKeys.current("some-scope")).toEqual([
			"some-scope",
			"current-user",
		]);
	});
});
