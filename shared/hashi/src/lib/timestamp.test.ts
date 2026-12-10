import { describe, expect, it } from "vitest";

import {
	formatFullTimestamp,
	formatTimestamp,
	parseUtcDate,
} from "./timestamp";

const now = Date.parse("2026-10-22T14:05:33Z");
const ago = (ms: number) => new Date(now - ms);
const cell = (date: Date, at: number | null = now, timeZone = "UTC") =>
	formatTimestamp(date, { now: at, timeZone });

describe("formatTimestamp", () => {
	it("reads under a minute as just now, including a little clock skew", () => {
		expect(cell(ago(0))).toBe("just now");
		expect(cell(ago(59_000))).toBe("just now");
		expect(cell(ago(-30_000))).toBe("just now");
	});

	it("counts minutes, then hours, under a day", () => {
		expect(cell(ago(60_000))).toBe("1 minute ago");
		expect(cell(ago(5 * 60_000 + 59_000))).toBe("5 minutes ago");
		expect(cell(ago(60 * 60_000))).toBe("1 hour ago");
		expect(cell(ago(23 * 60 * 60_000 + 59 * 60_000))).toBe("23 hours ago");
	});

	it("turns absolute with a 24-hour clock at a day old", () => {
		expect(cell(ago(24 * 60 * 60_000))).toBe("Oct 21, 14:05");
		expect(cell(new Date("2026-01-03T09:07:00Z"))).toBe("Jan 3, 09:07");
	});

	it("adds the year when it is not the current one", () => {
		expect(cell(new Date("2025-10-22T14:05:00Z"))).toBe("Oct 22, 2025, 14:05");
	});

	it("shows future dates in the absolute form", () => {
		expect(cell(new Date("2026-10-22T16:00:00Z"))).toBe("Oct 22, 16:00");
		expect(cell(new Date("2027-02-01T08:00:00Z"))).toBe("Feb 1, 2027, 08:00");
	});

	it("always shows the year when the current date is unknown", () => {
		expect(cell(ago(60_000), null)).toBe("Oct 22, 2026, 14:04");
	});

	it("reads the date and the year in the given time zone", () => {
		const newYearsEve = new Date("2026-12-31T23:30:00Z");
		expect(
			cell(newYearsEve, Date.parse("2027-01-02T10:00:00Z"), "Europe/Berlin")
		).toBe("Jan 1, 00:30");
	});
});

describe("formatFullTimestamp", () => {
	it("shows date, year and time to the second", () => {
		expect(formatFullTimestamp(new Date(now), "UTC")).toBe(
			"Oct 22, 2026, 14:05:33"
		);
		expect(
			formatFullTimestamp(new Date("2026-03-04T05:06:07Z"), "America/New_York")
		).toBe("Mar 4, 2026, 00:06:07");
	});
});

describe("parseUtcDate", () => {
	it("reads a timestamp with no zone as UTC, with a T or a space", () => {
		expect(parseUtcDate("2026-10-22T14:05:33").toISOString()).toBe(
			"2026-10-22T14:05:33.000Z"
		);
		expect(parseUtcDate("2026-10-22 14:05:33").toISOString()).toBe(
			"2026-10-22T14:05:33.000Z"
		);
	});

	it("keeps an explicit offset and a date with no time", () => {
		expect(parseUtcDate("2026-10-22T14:05:33+02:00").toISOString()).toBe(
			"2026-10-22T12:05:33.000Z"
		);
		expect(parseUtcDate("2026-10-22").toISOString()).toBe(
			"2026-10-22T00:00:00.000Z"
		);
	});
});
