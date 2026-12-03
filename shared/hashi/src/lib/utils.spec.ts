import { describe, expect, it } from "vitest";

import { cn } from "./utils";

describe("cn", () => {
	it("keeps a type role next to a color class", () => {
		expect(cn("text-label", "text-foreground")).toBe(
			"text-label text-foreground"
		);
		expect(cn("text-h20 text-foreground", "text-muted-foreground")).toBe(
			"text-h20 text-muted-foreground"
		);
	});

	it("still lets a later type role replace an earlier one", () => {
		expect(cn("text-body", "text-title")).toBe("text-title");
		expect(cn("text-sm", "text-label")).toBe("text-label");
	});
});
