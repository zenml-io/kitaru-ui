import { describe, expect, it } from "vitest";

import { fitListColumns } from "./fit-list-columns";

/** The runs list's columns: Run takes the slack, the rest reveal as the table widens */
const RUN_COLUMNS = [
	{ key: "run", defaultWidth: 0, reveal: 0 },
	{ key: "status", defaultWidth: 120, reveal: 0 },
	{ key: "pipeline", defaultWidth: 200, reveal: 640 },
	{ key: "stack", defaultWidth: 160, reveal: 768 },
	{ key: "created", defaultWidth: 140, reveal: 896 },
];

const fit = (
	columns: readonly (typeof RUN_COLUMNS)[number][],
	options: Partial<Parameters<typeof fitListColumns>[1]> = {}
) => {
	const { shown, slack } = fitListColumns(columns, {
		hidden: new Set(),
		width: 2000,
		columnWidths: {},
		lanes: 0,
		...options,
	});
	return { shown: shown.map((column) => column.key), slack: slack?.key };
};

describe("fitListColumns", () => {
	it("shows every column when the table is wide enough", () => {
		expect(fit(RUN_COLUMNS)).toEqual({
			shown: ["run", "status", "pipeline", "stack", "created"],
			slack: "run",
		});
	});

	it("leaves out hidden columns", () => {
		expect(
			fit(RUN_COLUMNS, { hidden: new Set(["status", "stack"]) }).shown
		).toEqual(["run", "pipeline", "created"]);
	});

	it("shows a column only from its reveal width", () => {
		expect(fit(RUN_COLUMNS, { width: 767 }).shown).toEqual([
			"run",
			"status",
			"pipeline",
		]);
		expect(fit(RUN_COLUMNS, { width: 768 }).shown).toEqual([
			"run",
			"status",
			"pipeline",
			"stack",
		]);
	});

	it("drops columns from the end until they fit beside the lanes", () => {
		// All revealed at 900: 160 (run) + 120 + 200 + 160 + 140 = 780, plus lanes
		expect(fit(RUN_COLUMNS, { width: 900, lanes: 120 }).shown).toEqual([
			"run",
			"status",
			"pipeline",
			"stack",
			"created",
		]);
		expect(fit(RUN_COLUMNS, { width: 900, lanes: 121 }).shown).toEqual([
			"run",
			"status",
			"pipeline",
			"stack",
		]);
		// 160 + 120 + 200 = 480 fits 900 - 400; adding stack's 160 does not
		expect(fit(RUN_COLUMNS, { width: 900, lanes: 400 }).shown).toEqual([
			"run",
			"status",
			"pipeline",
		]);
	});

	it("never drops the first column, however narrow", () => {
		expect(fit(RUN_COLUMNS, { width: 100, lanes: 200 })).toEqual({
			shown: ["run"],
			slack: "run",
		});
	});

	it("measures a column by the user's width over its default", () => {
		// Default widths: 160 + 120 + 200 + 160 + 140 = 780 fits 900
		expect(
			fit(RUN_COLUMNS, { width: 900, columnWidths: { pipeline: 400 } }).shown
		).toEqual(["run", "status", "pipeline", "stack"]);
		// A narrower user width makes room for a column the defaults would drop
		expect(
			fit(RUN_COLUMNS, {
				width: 900,
				lanes: 121,
				columnWidths: { status: 80 },
			}).shown
		).toEqual(["run", "status", "pipeline", "stack", "created"]);
	});

	it("counts a defaultWidth: 0 column as 160 and makes it the slack", () => {
		const columns = [
			{ key: "status", defaultWidth: 120, reveal: 0 },
			{ key: "run", defaultWidth: 0, reveal: 0 },
			{ key: "stack", defaultWidth: 160, reveal: 0 },
		];
		// 120 + 160 + 160 = 440
		expect(fit(columns, { width: 440 })).toEqual({
			shown: ["status", "run", "stack"],
			slack: "run",
		});
		expect(fit(columns, { width: 439 })).toEqual({
			shown: ["status", "run"],
			slack: "run",
		});
	});

	it("falls back to the last shown column for the slack", () => {
		const columns = RUN_COLUMNS.map((column) =>
			column.key === "run" ? { ...column, defaultWidth: 280 } : column
		);
		expect(fit(columns).slack).toBe("created");
		expect(fit(columns, { width: 700 }).slack).toBe("pipeline");
	});

	it("does not make a resized defaultWidth: 0 column the slack", () => {
		expect(fit(RUN_COLUMNS, { columnWidths: { run: 320 } }).slack).toBe(
			"created"
		);
	});

	it("falls back to the last shown column when the slack column is hidden", () => {
		expect(fit(RUN_COLUMNS, { hidden: new Set(["run"]), width: 700 })).toEqual({
			shown: ["status", "pipeline"],
			slack: "pipeline",
		});
	});
});
