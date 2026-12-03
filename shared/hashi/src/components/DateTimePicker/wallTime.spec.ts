import { describe, expect, it } from "vitest";

import { formatWallTime, parseWallTime, toWallTime } from "./wallTime";

describe("wall time", () => {
	it("reads a datetime-local value as a local day and time", () => {
		const parsed = parseWallTime("2026-12-31T23:59");
		expect(parsed?.time).toBe("23:59");
		expect(parsed?.date.getFullYear()).toBe(2026);
		expect(parsed?.date.getMonth()).toBe(11);
		expect(parsed?.date.getDate()).toBe(31);
	});

	it("rejects empty, malformed and impossible values", () => {
		expect(parseWallTime("")).toBeNull();
		expect(parseWallTime("2026-12-31")).toBeNull();
		expect(parseWallTime("2026-12-31T24:00")).toBeNull();
		expect(parseWallTime("2026-02-30T10:00")).toBeNull();
	});

	it("writes a day and time back without moving the day", () => {
		expect(toWallTime(new Date(2026, 0, 5), "06:00")).toBe("2026-01-05T06:00");
	});

	it("keeps a year under 100 instead of reading it as 19xx", () => {
		const parsed = parseWallTime("0050-01-01T00:00");
		expect(parsed?.date.getFullYear()).toBe(50);
		expect(parsed && toWallTime(parsed.date, parsed.time)).toBe(
			"0050-01-01T00:00"
		);
	});

	it("formats like the trigger shows it", () => {
		expect(formatWallTime("2026-12-31T23:59")).toBe("Dec 31, 2026, 23:59");
		expect(formatWallTime("")).toBe("");
	});
});
