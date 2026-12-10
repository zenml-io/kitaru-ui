import { describe, expect, it } from "vitest";

import { pluralize } from "./format";

describe("pluralize", () => {
	it("keeps the noun singular only for exactly one", () => {
		expect(pluralize(1, "run")).toBe("1 run");
		expect(pluralize(0, "run")).toBe("0 runs");
		expect(pluralize(3, "run")).toBe("3 runs");
	});

	it("uses the given plural for irregular nouns", () => {
		expect(pluralize(2, "entry", "entries")).toBe("2 entries");
		expect(pluralize(1, "entry", "entries")).toBe("1 entry");
	});
});
