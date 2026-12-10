import { describe, expect, it } from "vitest";

import { fitListColumns } from "./fit-list-columns";

/** The runs list's columns: Run takes the slack */
const RUN_COLUMNS = [
	{ key: "run", defaultWidth: 0 },
	{ key: "status", defaultWidth: 120 },
	{ key: "pipeline", defaultWidth: 200 },
	{ key: "stack", defaultWidth: 160 },
	{ key: "created", defaultWidth: 140 },
];

const fit = (
	columns: readonly (typeof RUN_COLUMNS)[number][],
	options: Partial<Parameters<typeof fitListColumns>[1]> = {}
) => {
	const { shown, slack } = fitListColumns(columns, {
		hidden: new Set(),
		columnWidths: {},
		...options,
	});
	return { shown: shown.map((column) => column.key), slack: slack?.key };
};

describe("fitListColumns", () => {
	it("shows every column", () => {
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

	it("makes a defaultWidth: 0 column the slack wherever it sits", () => {
		const columns = [
			{ key: "status", defaultWidth: 120 },
			{ key: "run", defaultWidth: 0 },
			{ key: "stack", defaultWidth: 160 },
		];
		expect(fit(columns).slack).toBe("run");
	});

	it("leaves slack undefined when every column has an explicit default width", () => {
		const columns = RUN_COLUMNS.map((column) =>
			column.key === "run" ? { ...column, defaultWidth: 280 } : column
		);
		expect(fit(columns).slack).toBeUndefined();
	});

	it("leaves slack undefined once the defaultWidth: 0 column is resized", () => {
		expect(
			fit(RUN_COLUMNS, { columnWidths: { run: 320 } }).slack
		).toBeUndefined();
	});

	it("leaves slack undefined when the slack column is hidden", () => {
		expect(fit(RUN_COLUMNS, { hidden: new Set(["run"]) })).toEqual({
			shown: ["status", "pipeline", "stack", "created"],
			slack: undefined,
		});
	});
});
