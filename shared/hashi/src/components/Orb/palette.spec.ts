import { describe, expect, it } from "vitest";

import { ORB_HUES, orbHueFor, ramps } from "./palette";

describe("orbHueFor", () => {
	it("matches the spec's FNV-1a hueForBot", () => {
		expect(orbHueFor("hulk")).toBe("ochre");
		expect(orbHueFor("optimization-bot")).toBe("dusk");
		expect(orbHueFor("kenji")).toBe("cyan");
	});

	it("reaches every hue in the palette", () => {
		const hues = new Set(
			Array.from({ length: 100 }, (_, index) => orbHueFor(`bot-${index}`))
		);
		expect([...hues].sort()).toEqual([...ORB_HUES].sort());
	});

	it("has a ramp for every hue", () => {
		expect(Object.keys(ramps).sort()).toEqual([...ORB_HUES].sort());
	});
});
