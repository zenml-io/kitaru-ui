import { describe, expect, it } from "vitest";
import {
	apiKeysListSearchToFilters,
	parseApiKeysListSearch,
} from "./api-key-search";

describe("parseApiKeysListSearch", () => {
	it("keeps a name", () => {
		expect(parseApiKeysListSearch({ name: "ci" })).toEqual({ name: "ci" });
	});

	it("reads a number the router parsed as the name it was typed as", () => {
		expect(parseApiKeysListSearch({ name: 123 })).toEqual({ name: "123" });
	});

	it("drops an empty or missing name", () => {
		expect(parseApiKeysListSearch({ name: "" })).toEqual({ name: undefined });
		expect(parseApiKeysListSearch({})).toEqual({ name: undefined });
	});
});

describe("apiKeysListSearchToFilters", () => {
	it("passes the name through as the request filter", () => {
		expect(apiKeysListSearchToFilters({ name: "ci" })).toEqual({ name: "ci" });
	});
});
