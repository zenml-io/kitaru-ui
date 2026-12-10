import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { TooltipProvider } from "../../primitives/tooltip/tooltip";
import {
	DataTable,
	type DataColumnDef,
	type DataTableProps,
} from "./DataTable";

(
	globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Row = { id: string; name: string };

const rows: Row[] = [
	{ id: "a", name: "Alpha" },
	{ id: "b", name: "Beta" },
];

const columns: DataColumnDef<Row>[] = [
	{
		key: "name",
		label: "Name",
		defaultVisible: true,
		defaultWidth: 200,
		sortable: true,
		render: (row) => row.name,
	},
	{
		key: "id",
		label: "Id",
		defaultVisible: true,
		defaultWidth: 120,
		sortable: true,
		render: (row) => row.id,
	},
	{
		key: "menu",
		label: "Actions",
		labelHidden: true,
		defaultVisible: true,
		defaultWidth: 60,
		pinned: "end",
		render: (row) => (
			<div>
				<button type="button">Open {row.name}</button>
			</div>
		),
	},
];

let root: Root | undefined;
let container: HTMLDivElement | undefined;

function render(props: Partial<DataTableProps<Row>> = {}) {
	container = document.createElement("div");
	document.body.append(container);
	root = createRoot(container);
	act(() =>
		root?.render(
			<TooltipProvider>
				<DataTable
					rows={rows}
					rowKey={(row) => row.id}
					columns={columns}
					visibleColumns={new Set(columns.map((column) => column.key))}
					emptyState={{ title: "", description: "" }}
					{...props}
				/>
			</TooltipProvider>
		)
	);
	return container;
}

afterEach(() => {
	act(() => root?.unmount());
	container?.remove();
	root = undefined;
});

describe("DataTable", () => {
	it("names the table itself", () => {
		const table = render({ "aria-label": "Artifact rows" }).querySelector(
			"table"
		);
		expect(table?.getAttribute("aria-label")).toBe("Artifact rows");
	});

	it("marks the sorted header with aria-sort", () => {
		const view = render({
			sort: { key: "id", direction: "desc", onSortChange: () => {} },
		});
		const headers = [
			...view.querySelectorAll<HTMLTableCellElement>("thead th"),
		];
		const sorted = headers.filter((th) => th.hasAttribute("aria-sort"));
		expect(sorted).toHaveLength(1);
		expect(sorted[0]?.textContent).toContain("Id");
		expect(sorted[0]?.getAttribute("aria-sort")).toBe("descending");
	});

	it("hides the filler lane from assistive tech", () => {
		const view = render({
			resizable: true,
			visibleColumns: new Set(["name", "id"]),
		});
		const hidden = view.querySelectorAll("[aria-hidden=true]");
		// One header cell and one cell per row
		expect(hidden).toHaveLength(1 + rows.length);
		for (const cell of hidden) expect(cell.textContent).toBe("");
	});

	it("lets presses on the pinned lane through to the row, but not on its controls", () => {
		const view = render();
		const lane = view.querySelector("tbody td:last-child");
		expect(lane?.className).toContain("pointer-events-none");
		expect(lane?.className).toContain(
			"[&_:is(a,button,input,select,textarea,[role=button],[role=checkbox],[role=switch],[tabindex])]:pointer-events-auto"
		);
	});

	it("inserts the filler lane before pinned actions when external columnWidths size every column", () => {
		const view = render({
			columnWidths: { name: 220, id: 140 },
			getResizeHandler: () => () => {},
		});
		const headers = [
			...view.querySelectorAll<HTMLTableCellElement>("thead th"),
		];
		// name, id, filler (aria-hidden), pinned actions
		expect(headers).toHaveLength(4);
		expect(headers[0]?.style.width).toBe("220px");
		expect(headers[1]?.style.width).toBe("140px");
		expect(headers[2]?.getAttribute("aria-hidden")).toBe("true");
		expect(headers[2]?.style.width).toBe("");
		expect(headers[3]?.textContent).toBe("Actions");
		// Both data columns keep their resize handles; filler and pinned actions do not
		expect(headers[0]?.querySelector(".cursor-col-resize")).not.toBeNull();
		expect(headers[1]?.querySelector(".cursor-col-resize")).not.toBeNull();
		expect(headers[2]?.querySelector(".cursor-col-resize")).toBeNull();
		expect(headers[3]?.querySelector(".cursor-col-resize")).toBeNull();
	});
});
