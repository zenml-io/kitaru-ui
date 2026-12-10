import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Ellipsis } from "lucide-react";

import { Button } from "@zenml/hashi/primitives/button";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Label } from "@zenml/hashi/primitives/label";
import { StatusMark } from "@zenml/hashi/components/StatusMark";
import type { StatusMarkStatus } from "@zenml/hashi/components/StatusMark";
import { TableIdentityCell } from "@zenml/hashi/components/TableIdentityCell";
import { TableToolbar } from "@zenml/hashi/components/TableToolbar";
import { SelectionBar } from "@zenml/hashi/components/SelectionBar";
import { TableFooter } from "@zenml/hashi/components/TableFooter";
import { KAIZEN_TABLE_RUNS } from "../../storybook/fixtures";

import { DataTable } from "./DataTable";
import type {
	DataColumnDef,
	EmptyStateProps,
	RowActionItem,
} from "./DataTable";

const meta: Meta<typeof DataTable> = {
	title: "Components/DataTable",
	component: DataTable,
	parameters: {
		design: {
			type: "figma",
			url: "https://www.figma.com/design/IZhfgAOIPjDObsCtpFKhRY/Hashi-Design-System?node-id=1150-1359",
		},
	},
};

export default meta;
type Story = StoryObj<typeof DataTable>;

// ─── Fixtures ─────────────────────────────────────────────────────────────────

interface PipelineRun {
	id: string;
	name: string;
	runId: string;
	status: StatusMarkStatus;
	stack: string;
	duration: string;
	cost: string;
}

const RUNS: PipelineRun[] = [
	{
		id: "run-3f2a81",
		name: "training_pipeline",
		runId: "run-3f2a81-44c9",
		status: "completed",
		stack: "zenml-eu-central",
		duration: "2m 14s",
		cost: "$1.82",
	},
	{
		id: "run-9b1c44",
		name: "feature_engineering",
		runId: "run-9b1c44-72e1",
		status: "running",
		stack: "zenml-eu-central",
		duration: "5m 18s",
		cost: "$0.94",
	},
	{
		id: "run-c7d4e9",
		name: "batch_inference",
		runId: "run-c7d4e9-1a05",
		status: "failed",
		stack: "zenml-us-east",
		duration: "45s",
		cost: "$0.11",
	},
	{
		id: "run-e210ab",
		name: "drift_detection",
		runId: "run-e210ab-98f3",
		status: "cached",
		stack: "research-sandbox",
		duration: "1m 02s",
		cost: "$0.00",
	},
];

/** No-op resize handler for stories — column resizing is wired by the
 * consuming app's `use-column-visibility`-style hook, not the component. */
const noopResizeHandler = () => () => {};

// The row's status is a mark in its identity cell, never a Status column
function pipelineIdentity(row: PipelineRun) {
	return (
		<TableIdentityCell
			media={
				<StatusMark
					status={row.status}
					size={16}
					label={row.status.charAt(0).toUpperCase() + row.status.slice(1)}
				/>
			}
			title={row.name}
			subtitle={row.runId}
		/>
	);
}

const COLUMNS: DataColumnDef<PipelineRun>[] = [
	{
		key: "name",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 220,
		render: pipelineIdentity,
	},
	{
		key: "stack",
		label: "Stack",
		defaultVisible: true,
		defaultWidth: 180,
		render: (row) => <span className="text-muted-foreground">{row.stack}</span>,
	},
	{
		key: "duration",
		label: "Duration",
		defaultVisible: true,
		defaultWidth: 100,
		render: (row) => <span className="tabular-nums">{row.duration}</span>,
	},
	{
		key: "cost",
		label: "Cost",
		defaultVisible: true,
		defaultWidth: 90,
		render: (row) => <span className="tabular-nums">{row.cost}</span>,
	},
];

function columnWidthsFor(columns: DataColumnDef<PipelineRun>[]) {
	return Object.fromEntries(columns.map((c) => [c.key, c.defaultWidth]));
}

const ALL_COLUMN_KEYS = new Set(COLUMNS.map((c) => c.key));

// ---------------------------------------------------------------------------
// Default — framed table, all columns visible, no row actions
// ---------------------------------------------------------------------------

export const Default: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			columnWidths={columnWidthsFor(COLUMNS)}
			getResizeHandler={noopResizeHandler}
			emptyState={{
				title: "No pipeline runs yet",
				description: "Runs appear here once a pipeline executes.",
			}}
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// Unframed — same table without the bordered card wrapper, for embedding
// inside a page section that already provides its own frame
// ---------------------------------------------------------------------------

export const Unframed: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			columnWidths={columnWidthsFor(COLUMNS)}
			getResizeHandler={noopResizeHandler}
			emptyState={{
				title: "No pipeline runs yet",
				description: "Runs appear here once a pipeline executes.",
			}}
		/>
	),
};

// ---------------------------------------------------------------------------
// WithRowActions — per-row ellipsis menu, including a destructive item
// ---------------------------------------------------------------------------

const ROW_ACTIONS: RowActionItem[] = [
	{ label: "View details", action: "view" },
	{ label: "Rerun pipeline", action: "rerun" },
	{ label: "Delete run", action: "delete", destructive: true },
];

export const WithRowActions: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			columnWidths={columnWidthsFor(COLUMNS)}
			getResizeHandler={noopResizeHandler}
			rowActions={ROW_ACTIONS}
			onRowAction={() => {}}
			emptyState={{
				title: "No pipeline runs yet",
				description: "Runs appear here once a pipeline executes.",
			}}
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// ColumnVisibility — a checkbox row toggling entries out of the
// `visibleColumns` Set, the way the app's columns dropdown drives the table
// ---------------------------------------------------------------------------

function ColumnVisibilityDemo() {
	const [visible, setVisible] = useState<Set<string>>(
		new Set(COLUMNS.map((c) => c.key))
	);

	function toggle(key: string) {
		setVisible((prev) => {
			const next = new Set(prev);
			if (next.has(key)) {
				next.delete(key);
			} else {
				next.add(key);
			}
			return next;
		});
	}

	return (
		<div className="flex flex-col gap-3">
			<div className="flex flex-wrap items-center gap-4">
				{COLUMNS.map((c) => (
					<div key={c.key} className="flex items-center gap-2">
						<Checkbox
							id={`col-${c.key}`}
							checked={visible.has(c.key)}
							onCheckedChange={() => toggle(c.key)}
						/>
						<Label htmlFor={`col-${c.key}`}>{c.label}</Label>
					</div>
				))}
			</div>
			<DataTable
				rows={RUNS}
				rowKey={(row) => row.id}
				columns={COLUMNS}
				visibleColumns={visible}
				columnWidths={columnWidthsFor(COLUMNS)}
				getResizeHandler={noopResizeHandler}
				emptyState={{
					title: "No pipeline runs yet",
					description: "Runs appear here once a pipeline executes.",
				}}
				framed
			/>
		</div>
	);
}

export const ColumnVisibility: Story = {
	render: () => <ColumnVisibilityDemo />,
};

// ---------------------------------------------------------------------------
// WithSelection — leading checkbox column, select-all header, selected tint
// ---------------------------------------------------------------------------

function SelectionDemo() {
	const [selected, setSelected] = useState<Set<string>>(new Set([RUNS[0].id]));

	const allSelected =
		RUNS.length > 0 && RUNS.every((run) => selected.has(run.id));
	const someSelected = !allSelected && RUNS.some((run) => selected.has(run.id));

	return (
		<div className="flex flex-col gap-3">
			<DataTable
				rows={RUNS}
				rowKey={(row) => row.id}
				columns={COLUMNS}
				visibleColumns={ALL_COLUMN_KEYS}
				columnWidths={columnWidthsFor(COLUMNS)}
				getResizeHandler={noopResizeHandler}
				selection={{
					isSelected: (row) => selected.has(row.id),
					onToggleRow: (row, isSelected) =>
						setSelected((prev) => {
							const next = new Set(prev);
							if (isSelected) {
								next.add(row.id);
							} else {
								next.delete(row.id);
							}
							return next;
						}),
					onToggleAll: (isSelected) =>
						setSelected(
							isSelected ? new Set(RUNS.map((run) => run.id)) : new Set()
						),
					allSelected,
					someSelected,
				}}
				emptyState={{
					title: "No pipeline runs yet",
					description: "Runs appear here once a pipeline executes.",
				}}
				framed
			/>
			<p className="text-xs text-muted-foreground">
				{selected.size} of {RUNS.length} runs selected
			</p>
		</div>
	);
}

export const WithSelection: Story = {
	render: () => <SelectionDemo />,
};

// ---------------------------------------------------------------------------
// EmptyState — custom title/description and an action button
// ---------------------------------------------------------------------------

const EMPTY_STATE: EmptyStateProps = {
	title: "No pipeline runs in this project",
	description:
		"Trigger a run from the CLI or connect a schedule to see results here.",
	action: <Button size="sm">Run a pipeline</Button>,
};

export const EmptyState: Story = {
	render: () => (
		<DataTable
			rows={[]}
			rowKey={(row: PipelineRun) => row.id}
			columns={COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			columnWidths={columnWidthsFor(COLUMNS)}
			getResizeHandler={noopResizeHandler}
			emptyState={EMPTY_STATE}
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// Composed — realistic identity cells (media + title + subtitle) alongside
// status badges, the way flows-list and executions-table render the table
// ---------------------------------------------------------------------------

const COMPOSED_COLUMNS: DataColumnDef<PipelineRun>[] = [
	{
		key: "name",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 280,
		render: (row) => (
			<TableIdentityCell
				media={
					<StatusMark
						status={row.status}
						size={16}
						label={row.status.charAt(0).toUpperCase() + row.status.slice(1)}
					/>
				}
				title={row.name}
				titleCopyText={row.name}
				subtitle={row.runId}
				subtitleCopyText={row.runId}
			/>
		),
	},
	{
		key: "stack",
		label: "Stack",
		defaultVisible: true,
		defaultWidth: 180,
		render: (row) => <span className="text-muted-foreground">{row.stack}</span>,
	},
	{
		key: "duration",
		label: "Duration",
		defaultVisible: true,
		defaultWidth: 100,
		render: (row) => <span className="tabular-nums">{row.duration}</span>,
	},
];

export const Composed: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={COMPOSED_COLUMNS}
			visibleColumns={new Set(COMPOSED_COLUMNS.map((c) => c.key))}
			columnWidths={columnWidthsFor(COMPOSED_COLUMNS)}
			getResizeHandler={noopResizeHandler}
			rowActions={ROW_ACTIONS}
			onRowAction={() => {}}
			emptyState={{
				title: "No pipeline runs yet",
				description: "Runs appear here once a pipeline executes.",
			}}
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// ColumnGroups — tinted header row plus a group boundary: fixed columns
// (uppercase headers) on the left, dynamic evaluator columns (lowercase mono
// headers via `headerClassName`) after a `separatorBefore` vertical rule,
// the way the Kitaru sessions table splits fixed vs evaluator columns
// ---------------------------------------------------------------------------

const GROUPED_COLUMNS: DataColumnDef<PipelineRun>[] = [
	{
		key: "name",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 220,
		render: pipelineIdentity,
	},
	{
		key: "duration",
		label: "latency",
		defaultVisible: true,
		defaultWidth: 100,
		headerClassName: "font-mono normal-case tracking-normal",
		separatorBefore: true,
		render: (row) => <span className="tabular-nums">{row.duration}</span>,
	},
	{
		key: "cost",
		label: "cost-delta",
		defaultVisible: true,
		defaultWidth: 100,
		headerClassName: "font-mono normal-case tracking-normal",
		render: (row) => <span className="tabular-nums">{row.cost}</span>,
	},
];

export const ColumnGroups: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={GROUPED_COLUMNS}
			visibleColumns={new Set(GROUPED_COLUMNS.map((c) => c.key))}
			columnWidths={columnWidthsFor(GROUPED_COLUMNS)}
			getResizeHandler={noopResizeHandler}
			headerRowClassName="bg-muted"
			emptyState={{
				title: "No pipeline runs yet",
				description: "Runs appear here once a pipeline executes.",
			}}
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// StickyColumns — identity column frozen left and row actions frozen right
// while the middle columns scroll horizontally in a narrow container (the
// Kitaru sessions table at small viewports)
// ---------------------------------------------------------------------------

function StickyDemo() {
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const allSelected = selected.size === RUNS.length;
	const someSelected = selected.size > 0 && !allSelected;

	return (
		<div className="w-[520px]">
			<DataTable
				rows={RUNS}
				rowKey={(row) => row.id}
				columns={GROUPED_COLUMNS}
				visibleColumns={new Set(GROUPED_COLUMNS.map((c) => c.key))}
				columnWidths={columnWidthsFor(GROUPED_COLUMNS)}
				getResizeHandler={noopResizeHandler}
				headerRowClassName="bg-muted"
				stickyIdentity
				stickyActions
				selection={{
					isSelected: (row) => selected.has(row.id),
					onToggleRow: (row, isSelected) =>
						setSelected((prev) => {
							const next = new Set(prev);
							if (isSelected) {
								next.add(row.id);
							} else {
								next.delete(row.id);
							}
							return next;
						}),
					onToggleAll: (isSelected) =>
						setSelected(
							isSelected ? new Set(RUNS.map((run) => run.id)) : new Set()
						),
					allSelected,
					someSelected,
				}}
				rowActions={[{ label: "View run", action: "view" }]}
				emptyState={{
					title: "No pipeline runs yet",
					description: "Runs appear here once a pipeline executes.",
				}}
				framed
			/>
		</div>
	);
}

export const StickyColumns: Story = {
	render: () => <StickyDemo />,
};

// ---------------------------------------------------------------------------
// StickyHeader — the header stays at the top of the box that scrolls the rows,
// with its rule drawn on the cells so it scrolls with nothing
// ---------------------------------------------------------------------------

export const StickyHeader: Story = {
	render: () => (
		<div tabIndex={0} className="h-60 overflow-y-auto rounded-lg border">
			<DataTable
				rows={[...RUNS, ...RUNS, ...RUNS].map((row, i) => ({
					...row,
					id: `${row.id}-${i}`,
				}))}
				rowKey={(row) => row.id}
				columns={COLUMNS}
				visibleColumns={ALL_COLUMN_KEYS}
				columnWidths={columnWidthsFor(COLUMNS)}
				getResizeHandler={noopResizeHandler}
				headerRowClassName="bg-muted"
				stickyHeader
				emptyState={{
					title: "No pipeline runs yet",
					description: "Runs appear here once a pipeline executes.",
				}}
			/>
		</div>
	),
};

// ---------------------------------------------------------------------------
// Spill — a table wider than its box keeps every column: the box scrolls both
// ways and the header stays at its top
// ---------------------------------------------------------------------------

export const Spill: Story = {
	render: () => (
		<div
			tabIndex={0}
			className="h-60 w-[420px] overflow-auto rounded-lg border"
		>
			<DataTable
				rows={[...RUNS, ...RUNS, ...RUNS].map((row, i) => ({
					...row,
					id: `${row.id}-${i}`,
				}))}
				rowKey={(row) => row.id}
				columns={COLUMNS}
				visibleColumns={ALL_COLUMN_KEYS}
				columnWidths={columnWidthsFor(COLUMNS)}
				getResizeHandler={noopResizeHandler}
				headerRowClassName="bg-muted"
				stickyHeader
				spill
				emptyState={{
					title: "No pipeline runs yet",
					description: "Runs appear here once a pipeline executes.",
				}}
			/>
		</div>
	),
};

// ---------------------------------------------------------------------------
// BandedEvaluationColumns — two-line headers (`headerHint` carries the
// evaluator qualifier under the evaluation name, muted + normal-case
// regardless of the header row's own uppercase/tracking) paired with
// `cellClassName` so the banded look (full-bleed left rule + stretch
// padding) runs through both the header and every row — the Kitaru
// experiments Sessions-tab column grammar (M-2, board 15N2-2)
// ---------------------------------------------------------------------------

const BANDED_COLUMNS: DataColumnDef<PipelineRun>[] = [
	{
		key: "name",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 220,
		render: pipelineIdentity,
	},
	{
		key: "duration",
		label: "latency",
		defaultVisible: true,
		defaultWidth: 140,
		headerClassName: "font-mono normal-case tracking-normal",
		headerHint: "built-in",
		separatorBefore: true,
		cellClassName: "pl-5",
		render: (row) => <span className="tabular-nums">{row.duration}</span>,
	},
	{
		key: "cost",
		label: "answer-grade",
		defaultVisible: true,
		defaultWidth: 140,
		headerClassName: "font-mono normal-case tracking-normal",
		headerHint: "relevance",
		separatorBefore: true,
		cellClassName: "pl-5",
		render: (row) => <span className="tabular-nums">{row.cost}</span>,
	},
];

export const BandedEvaluationColumns: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={BANDED_COLUMNS}
			visibleColumns={new Set(BANDED_COLUMNS.map((c) => c.key))}
			columnWidths={columnWidthsFor(BANDED_COLUMNS)}
			getResizeHandler={noopResizeHandler}
			headerRowClassName="bg-muted"
			emptyState={{
				title: "No pipeline runs yet",
				description: "Runs appear here once a pipeline executes.",
			}}
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// ClippedHeaders — evaluator columns whose label and hint both outrun the
// 160px they are declared on. The column keeps that width instead of growing
// to fit, so each header line ellipses inside its own cell instead of painting
// over the next column. The first column also sorts, which is the narrower
// case: there the label has to shrink inside a flex button without pushing the
// chevron out of the cell
// ---------------------------------------------------------------------------

const LONG_HEADER_KEYS = [
	"adjacent_identical_inputs",
	"empty_llm_call_results",
	"failed_tool_calls",
];

const LONG_HEADER_COLUMNS: DataColumnDef<PipelineRun>[] = [
	{
		key: "name",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 220,
		render: pipelineIdentity,
	},
	...LONG_HEADER_KEYS.map((key, index): DataColumnDef<PipelineRun> => ({
		key,
		label: key,
		defaultVisible: true,
		defaultWidth: 160,
		headerClassName: "font-mono normal-case tracking-normal",
		headerHint: "kitaru/llm-call-signals · float",
		sortable: index === 0,
		render: () => <span className="tabular-nums">{[42, 7, 0][index]}</span>,
	})),
];

export const ClippedHeaders: Story = {
	render: function ClippedHeadersStory() {
		const [sortKey, setSortKey] = useState<string | null>(null);

		return (
			// The widths only bind while the table is no wider than their sum —
			// `table-fixed` shares out any surplus, which would hand these columns
			// enough room to fit and quietly stop reproducing the bug.
			<div className="w-[700px]">
				<DataTable
					rows={RUNS}
					rowKey={(row) => row.id}
					columns={LONG_HEADER_COLUMNS}
					visibleColumns={new Set(LONG_HEADER_COLUMNS.map((c) => c.key))}
					columnWidths={columnWidthsFor(LONG_HEADER_COLUMNS)}
					getResizeHandler={noopResizeHandler}
					sort={{
						key: sortKey,
						direction: "asc",
						onSortChange: setSortKey,
					}}
					headerRowClassName="bg-muted"
					emptyState={{
						title: "No pipeline runs yet",
						description: "Runs appear here once a pipeline executes.",
					}}
					framed
				/>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const headers = Array.from(
			canvasElement.querySelectorAll<HTMLElement>('th[data-slot="table-head"]')
		).filter((th) => LONG_HEADER_KEYS.some((k) => th.textContent?.includes(k)));
		expect(headers).toHaveLength(LONG_HEADER_KEYS.length);

		for (const th of headers) {
			// The cell is what stops a header escaping its column…
			await expect(th).toHaveStyle({ overflow: "hidden" });

			// …and the ellipsis is a separate class on each line, so assert it
			// separately: dropping `truncate` still clips, just mid-glyph.
			const hint = th.querySelector<HTMLElement>(
				":scope > span > span:last-child"
			)!;
			expect(hint.scrollWidth).toBeGreaterThan(hint.clientWidth);
			await expect(hint).toHaveStyle({ textOverflow: "ellipsis" });

			// Clipped or not, every line rags to the cell's own edge.
			expect(th.getBoundingClientRect().right).toBeGreaterThanOrEqual(
				hint.getBoundingClientRect().right
			);

			// A sortable header shrinks its label, not its affordance: the label
			// ellipses like any other, and the chevron survives inside the cell.
			const chevron = th.querySelector<SVGElement>("svg");
			if (chevron) {
				const label = th.querySelector<HTMLElement>("button > span")!;
				expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
				await expect(label).toHaveStyle({ textOverflow: "ellipsis" });
				expect(chevron.getBoundingClientRect().width).toBeGreaterThan(0);
				expect(th.getBoundingClientRect().right).toBeGreaterThanOrEqual(
					chevron.getBoundingClientRect().right
				);
			}
		}
	},
};

// ---------------------------------------------------------------------------
// Sortable — columns opt in with `sortable`; the table reports the intent and
// the caller owns both the direction and the row order
// ---------------------------------------------------------------------------

const SORTABLE_COLUMNS: DataColumnDef<PipelineRun>[] = COLUMNS.map((c) =>
	c.key === "name" || c.key === "duration" ? { ...c, sortable: true } : c
);

export const Sortable: Story = {
	render: function SortableStory() {
		const [sortKey, setSortKey] = useState<string | null>("name");
		const [direction, setDirection] = useState<"asc" | "desc">("asc");

		const sorted = [...RUNS].sort((a, b) => {
			if (!sortKey) return 0;
			const [x, y] = [a, b].map((r) => String(r[sortKey as keyof PipelineRun]));
			return direction === "asc" ? x.localeCompare(y) : y.localeCompare(x);
		});

		return (
			<DataTable
				rows={sorted}
				rowKey={(row) => row.id}
				columns={SORTABLE_COLUMNS}
				visibleColumns={ALL_COLUMN_KEYS}
				sort={{
					key: sortKey,
					direction,
					onSortChange: (key) => {
						if (key === sortKey) {
							setDirection((d) => (d === "asc" ? "desc" : "asc"));
						} else {
							setSortKey(key);
							setDirection("asc");
						}
					},
				}}
				emptyState={EMPTY_STATE}
				framed
			/>
		);
	},
};

// ---------------------------------------------------------------------------
// Expandable — a chevron lane, and per-row content in one spanning cell
// ---------------------------------------------------------------------------

export const Expandable: Story = {
	render: function ExpandableStory() {
		const [open, setOpen] = useState<string[]>([RUNS[0].id]);

		return (
			<DataTable
				rows={RUNS}
				rowKey={(row) => row.id}
				columns={COLUMNS}
				visibleColumns={ALL_COLUMN_KEYS}
				expansion={{
					label: (row) => row.name,
					isExpanded: (row) => open.includes(row.id),
					onToggle: (row) =>
						setOpen((current) =>
							current.includes(row.id)
								? current.filter((id) => id !== row.id)
								: [...current, row.id]
						),
					renderExpanded: (row) => (
						<ul className="divide-y divide-border">
							{["step_one", "step_two"].map((step) => (
								<li
									key={step}
									className="py-2.5 pr-4 pl-18 font-mono text-xs text-muted-foreground"
								>
									{row.name} › {step}
								</li>
							))}
						</ul>
					),
				}}
				emptyState={EMPTY_STATE}
				framed
			/>
		);
	},
};

// ---------------------------------------------------------------------------
// RowClick — whole row is the target, for lists that navigate
// ---------------------------------------------------------------------------

export const RowClick: Story = {
	render: function RowClickStory() {
		const [opened, setOpened] = useState<string | null>(null);

		return (
			<div className="flex flex-col gap-3">
				<p className="text-sm text-muted-foreground">
					Opened: <span className="font-mono">{opened ?? "—"}</span>
				</p>
				<DataTable
					rows={RUNS}
					rowKey={(row) => row.id}
					columns={COLUMNS}
					visibleColumns={ALL_COLUMN_KEYS}
					onRowClick={(row) => setOpened(row.name)}
					emptyState={EMPTY_STATE}
					framed
				/>
			</div>
		);
	},
};

// ---------------------------------------------------------------------------
// GroupedHeaders — adjacent columns sharing a `group` get one spanning cell
// above them, so a pair of runs can head their own lanes. The candidate lane
// is named after a model, which is how these overrun their span and clip
// ---------------------------------------------------------------------------

const LANE_COLUMNS: DataColumnDef<PipelineRun>[] = [
	{
		key: "lane-name",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 200,
		render: (row) => <span className="font-mono text-xs">{row.name}</span>,
	},
	{
		key: "base-duration",
		label: "Duration",
		group: "baseline · v1",
		groupClassName: "font-mono normal-case",
		separatorBefore: true,
		defaultVisible: true,
		defaultWidth: 110,
		render: (row) => <span className="font-mono text-xs">{row.duration}</span>,
	},
	{
		key: "base-cost",
		label: "Cost",
		group: "baseline · v1",
		defaultVisible: true,
		defaultWidth: 90,
		render: (row) => <span className="font-mono text-xs">{row.cost}</span>,
	},
	{
		key: "cand-duration",
		label: "Duration",
		group: "candidate · claude-opus-4-5-20260101",
		groupClassName: "font-mono normal-case",
		separatorBefore: true,
		defaultVisible: true,
		defaultWidth: 110,
		render: (row) => <span className="font-mono text-xs">{row.duration}</span>,
	},
	{
		key: "cand-cost",
		label: "Cost",
		group: "candidate · claude-opus-4-5-20260101",
		defaultVisible: true,
		defaultWidth: 90,
		render: (row) => <span className="font-mono text-xs">{row.cost}</span>,
	},
];

export const GroupedHeaders: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={LANE_COLUMNS}
			visibleColumns={new Set(LANE_COLUMNS.map((c) => c.key))}
			emptyState={EMPTY_STATE}
			headerRowClassName="bg-muted"
			framed
		/>
	),
};

// ---------------------------------------------------------------------------
// LongText — the reason the table is `table-fixed`. Nobody writes a pipeline
// name or a description to fit a column, and under the browser's default
// `auto` layout a column is as wide as its content: one long value used to
// widen its own column until Duration and Cost sat off the right edge,
// for every row in the table. Fixed layout hands each column the width it
// declares in `defaultWidth`, so the long value clips instead of shoving.
//
// The ellipsis itself comes from `truncate` on the cell's own content — the
// column supplies the bound that finally makes it work.
// ---------------------------------------------------------------------------

const LONG_RUNS: PipelineRun[] = [
	{
		...RUNS[0],
		name: "training_pipeline_with_a_name_nobody_shortened_before_committing_it_to_the_registry",
		stack: "zenml-eu-central-1-shared-production-cluster-with-gpu-nodes",
	},
	{
		...RUNS[1],
		name: "https://zenml.internal.example.com/pipelines/feature_engineering?filter=%7B%22status%22%3A%22failed%22%7D",
		stack: "zenml-eu-central",
	},
	RUNS[2],
];

// The two free-text columns truncate; the rest are the shared fixtures. Both
// halves of the story matter: Pipeline and Stack end in an ellipsis, and
// Duration and Cost are still on screen, which is the part that used
// not to be true.
const LONG_TEXT_COLUMNS: DataColumnDef<PipelineRun>[] = COLUMNS.map((column) =>
	column.key === "name" || column.key === "stack"
		? {
				...column,
				render: (row: PipelineRun) => (
					<span
						className={
							column.key === "name"
								? "block truncate font-medium text-foreground"
								: "block truncate text-muted-foreground"
						}
					>
						{column.key === "name" ? row.name : row.stack}
					</span>
				),
			}
		: column
);

export const LongText: Story = {
	render: () => (
		<DataTable
			rows={LONG_RUNS}
			rowKey={(row) => row.id}
			columns={LONG_TEXT_COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			emptyState={EMPTY_STATE}
			framed
		/>
	),
};

type KaizenRun = (typeof KAIZEN_TABLE_RUNS)[number];

const KAIZEN_RUN_COLUMNS: DataColumnDef<KaizenRun>[] = [
	{
		key: "run",
		label: "Run",
		defaultVisible: true,
		defaultWidth: 90,
		render: (row) => <span className="text-body">{row.run}</span>,
	},
	{
		key: "pipeline",
		label: "Pipeline",
		defaultVisible: true,
		defaultWidth: 340,
		render: (row) => <span className="text-body">{row.pipeline}</span>,
	},
	{
		key: "status",
		label: "Status",
		defaultVisible: true,
		defaultWidth: 150,
		render: (row) => <span className="text-value">{row.status}</span>,
	},
	{
		key: "stack",
		label: "Stack",
		defaultVisible: true,
		defaultWidth: 180,
		render: (row) => <span className="text-value">{row.stack}</span>,
	},
	{
		key: "created",
		label: "Created",
		defaultVisible: true,
		defaultWidth: 180,
		render: (row) => <span className="text-value">{row.created}</span>,
	},
];

/** Table chrome with a controlled selection across all 482 matching runs. */
export const KaizenList: Story = {
	render: function Render() {
		const [picked, setPicked] = useState(new Set<string>());
		const [allMatching, setAllMatching] = useState(false);
		const count = allMatching ? 482 - picked.size : picked.size;
		const isSelected = (row: KaizenRun) =>
			allMatching ? !picked.has(row.run) : picked.has(row.run);
		const clear = () => {
			setPicked(new Set());
			setAllMatching(false);
		};
		return (
			<div className="w-[1366px] bg-card">
				{count > 0 ? (
					<SelectionBar
						count={count}
						total={482}
						onClear={clear}
						onSelectAll={() => {
							setAllMatching(true);
							setPicked(new Set());
						}}
						actions={
							<>
								<Button
									type="button"
									variant="outline"
									size="sm"
									className="h-7 border-border bg-transparent text-body font-normal text-foreground transition-none active:scale-100 @max-2xl:hidden dark:bg-transparent"
								>
									Add tags
								</Button>
								<Button
									type="button"
									variant="outline"
									size="sm"
									className="h-7 border-border bg-transparent text-body font-normal text-destructive-text transition-none active:scale-100 @max-2xl:hidden dark:bg-transparent"
								>
									Delete
								</Button>
								<Button type="button" size="sm" className="h-7 px-3 text-body">
									Compare
								</Button>
							</>
						}
					/>
				) : (
					<TableToolbar view="All runs" />
				)}
				<DataTable
					rows={KAIZEN_TABLE_RUNS}
					rowKey={(row) => row.run}
					columns={KAIZEN_RUN_COLUMNS}
					visibleColumns={
						new Set(KAIZEN_RUN_COLUMNS.map((column) => column.key))
					}
					rowClassName={() => "h-11"}
					emptyState={{
						title: "No runs",
						description: "Start a pipeline to see its runs here.",
					}}
					selection={{
						isSelected,
						onToggleRow: (row, selected) =>
							setPicked((current) => {
								const next = new Set(current);
								if (selected !== allMatching) next.add(row.run);
								else next.delete(row.run);
								return next;
							}),
						onToggleAll: (selected) => {
							setAllMatching(false);
							setPicked(
								new Set(selected ? KAIZEN_TABLE_RUNS.map((row) => row.run) : [])
							);
						},
						allSelected: KAIZEN_TABLE_RUNS.every(isSelected),
						someSelected:
							KAIZEN_TABLE_RUNS.some(isSelected) &&
							!KAIZEN_TABLE_RUNS.every(isSelected),
					}}
				/>
				<TableFooter
					updated="Updated 12s ago"
					range="1–6 of 482"
					onNext={() => {}}
				/>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await expect(
			canvas.getAllByRole("checkbox", { name: "Select row" })
		).toHaveLength(6);
		await userEvent.click(
			canvas.getAllByRole("checkbox", { name: "Select row" })[0]!
		);
		await expect(canvas.getByText("1 selected")).toBeVisible();
		await expect(
			canvas.getByRole("checkbox", { name: "Select all rows" })
		).toBePartiallyChecked();
		await userEvent.click(
			canvas.getByRole("button", { name: "Select all 482" })
		);
		await expect(canvas.getByText("482 selected")).toBeVisible();
		await expect(
			canvas.getByRole("checkbox", { name: "Select all rows" })
		).toBeChecked();
		await userEvent.keyboard("{Escape}");
		await expect(
			canvas.getByRole("button", { name: "View All runs" })
		).toBeVisible();
		await expect(
			canvas.getByRole("checkbox", { name: "Select all rows" })
		).not.toBeChecked();
		await userEvent.click(
			canvas.getByRole("checkbox", { name: "Select all rows" })
		);
		await expect(canvas.getByText("6 selected")).toBeVisible();
		await userEvent.click(
			canvas.getByRole("checkbox", { name: "Clear selection" })
		);
		await expect(
			canvas.getByRole("button", { name: "View All runs" })
		).toBeVisible();
	},
};

// ---------------------------------------------------------------------------
// Grouped — rows split under a head per key
// ---------------------------------------------------------------------------

export const Grouped: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			groupBy={(row) => row.stack}
			emptyState={EMPTY_STATE}
			framed
		/>
	),
	play: async ({ canvas }) => {
		await expect(canvas.getAllByText("zenml-eu-central")).toHaveLength(3);
		await expect(canvas.getAllByRole("row")).toHaveLength(1 + 3 + 4);
	},
};

const STATUS_MARKS: Record<string, StatusMarkStatus> = {
	Running: "running",
	Failed: "failed",
	Completed: "completed",
};

/** The runs list grouped by status, with the table chrome around it. */
export const KaizenGrouped: Story = {
	render: () => (
		<div data-crop="grouped" className="w-[1366px] bg-card">
			<TableToolbar view="All runs" />
			<DataTable
				rows={KAIZEN_TABLE_RUNS}
				rowKey={(row) => row.run}
				columns={KAIZEN_RUN_COLUMNS}
				visibleColumns={new Set(KAIZEN_RUN_COLUMNS.map((column) => column.key))}
				rowClassName={() => "h-11"}
				groupBy={(row) => row.status}
				renderGroupHead={(key, rows) => (
					<>
						<StatusMark status={STATUS_MARKS[key] ?? "unknown"} size={14} />
						<span className="text-body font-semibold text-foreground">
							{key}
						</span>
						<span className="text-body text-tertiary-foreground">
							{rows.length}
						</span>
					</>
				)}
				emptyState={{
					title: "No runs",
					description: "Start a pipeline to see its runs here.",
				}}
			/>
			<TableFooter
				updated="Updated 12s ago"
				range="1–6 of 482"
				onNext={() => {}}
			/>
		</div>
	),
	play: async ({ canvasElement }) => {
		const heads = canvasElement.querySelectorAll("[data-group-head]");
		await expect(heads).toHaveLength(3);
		await expect(heads[0]!.getBoundingClientRect().height).toBe(36);
		await expect(heads[0]!).toHaveTextContent("Running2");
		await expect(heads[1]!).toHaveTextContent("Failed1");
		await expect(heads[2]!).toHaveTextContent("Completed3");
	},
};

/** Row checkboxes named by the row, with no select-all in the header. */
export const SelectionLabels: Story = {
	render: function Render() {
		const [picked, setPicked] = useState(new Set<string>());
		return (
			<div className="w-[1366px] bg-card">
				<DataTable
					rows={KAIZEN_TABLE_RUNS}
					rowKey={(row) => row.run}
					columns={KAIZEN_RUN_COLUMNS}
					visibleColumns={
						new Set(KAIZEN_RUN_COLUMNS.map((column) => column.key))
					}
					emptyState={{
						title: "No runs",
						description: "Start a pipeline to see its runs here.",
					}}
					selection={{
						isSelected: (row) => picked.has(row.run),
						onToggleRow: (row, selected) =>
							setPicked((current) => {
								const next = new Set(current);
								if (selected) next.add(row.run);
								else next.delete(row.run);
								return next;
							}),
						onToggleAll: () => {},
						allSelected: false,
						someSelected: picked.size > 0,
						rowLabel: (row) => `Select run ${row.run}`,
						selectAll: false,
					}}
				/>
			</div>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await expect(
			canvas.queryByRole("checkbox", { name: "Select all rows" })
		).toBeNull();
		await expect(
			canvas.queryByRole("checkbox", { name: "Select row" })
		).toBeNull();
		const first = canvas.getByRole("checkbox", {
			name: `Select run ${KAIZEN_TABLE_RUNS[0]!.run}`,
		});
		await userEvent.click(first);
		await expect(first).toBeChecked();
	},
};

// ---------------------------------------------------------------------------
// Pinned — the row menu stays at the right edge while the table scrolls
// sideways, in a spilling list and in the table's own overflow container
// ---------------------------------------------------------------------------

const PINNED_ROWS = [...RUNS, ...RUNS, ...RUNS].map((row, i) => ({
	...row,
	id: `${row.id}-${i}`,
}));

const PINNED_COLUMNS: DataColumnDef<PipelineRun>[] = [
	...COLUMNS,
	{
		key: "actions",
		label: "Actions",
		labelHidden: true,
		defaultVisible: true,
		defaultWidth: 48,
		resizable: false,
		pinned: "end",
		render: () => (
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<IconButton
							icon={<Ellipsis className="size-4" />}
							label="Row actions"
							variant="ghost"
							size="icon"
						/>
					}
				/>
				<DropdownMenuContent align="end" className="w-40">
					{ROW_ACTIONS.map((item) => (
						<DropdownMenuItem
							key={item.action}
							variant={item.destructive ? "destructive" : undefined}
						>
							{item.label}
						</DropdownMenuItem>
					))}
				</DropdownMenuContent>
			</DropdownMenu>
		),
	},
];

// The last header and body cells sit flush with the scroller's right edge
async function expectPinnedAtRightEdge(scroller: HTMLElement) {
	scroller.scrollLeft = 0;
	const edge = scroller.getBoundingClientRect().right - scroller.clientLeft;
	const head = scroller.querySelector("thead tr:last-child th:last-child")!;
	const cell = scroller.querySelector("tbody tr td:last-child")!;
	await expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
	await expect(Math.round(head.getBoundingClientRect().right)).toBe(
		Math.round(edge)
	);
	await expect(Math.round(cell.getBoundingClientRect().right)).toBe(
		Math.round(edge)
	);
}

export const PinnedColumn: Story = {
	render: function Render() {
		const [picked, setPicked] = useState(new Set([PINNED_ROWS[1]!.id]));
		return (
			<div
				data-testid="scroller"
				tabIndex={0}
				className="h-60 w-[420px] overflow-auto rounded-lg border bg-card"
			>
				<DataTable
					rows={PINNED_ROWS}
					rowKey={(row) => row.id}
					columns={PINNED_COLUMNS}
					visibleColumns={new Set(PINNED_COLUMNS.map((c) => c.key))}
					columnWidths={columnWidthsFor(PINNED_COLUMNS)}
					headerRowClassName="bg-secondary"
					rowClassName={() =>
						"data-[selected]:bg-selected data-[selected]:hover:bg-selected"
					}
					selection={{
						isSelected: (row) => picked.has(row.id),
						onToggleRow: (row, selected) =>
							setPicked((current) => {
								const next = new Set(current);
								if (selected) next.add(row.id);
								else next.delete(row.id);
								return next;
							}),
						onToggleAll: (selected) =>
							setPicked(
								new Set(selected ? PINNED_ROWS.map((row) => row.id) : [])
							),
						allSelected: picked.size === PINNED_ROWS.length,
						someSelected: picked.size > 0 && picked.size < PINNED_ROWS.length,
					}}
					stickyHeader
					spill
					emptyState={{ title: "No pipeline runs yet", description: "" }}
				/>
			</div>
		);
	},
	play: async ({ canvas }) => {
		await expectPinnedAtRightEdge(canvas.getByTestId("scroller"));
	},
};

export const PinnedRowActions: Story = {
	render: () => (
		<div data-testid="frame" className="w-[420px]">
			<DataTable
				rows={RUNS}
				rowKey={(row) => row.id}
				columns={COLUMNS}
				visibleColumns={ALL_COLUMN_KEYS}
				columnWidths={columnWidthsFor(COLUMNS)}
				rowActions={ROW_ACTIONS}
				onRowAction={() => {}}
				emptyState={{ title: "No pipeline runs yet", description: "" }}
				framed
			/>
		</div>
	),
	play: async ({ canvas }) => {
		const scroller = canvas
			.getByTestId("frame")
			.querySelector<HTMLElement>('[data-slot="table-container"]')!;
		await expectPinnedAtRightEdge(scroller);
	},
};

export const CapsHeader: Story = {
	render: () => (
		<DataTable
			rows={RUNS}
			rowKey={(row) => row.id}
			columns={COLUMNS}
			visibleColumns={ALL_COLUMN_KEYS}
			columnWidths={columnWidthsFor(COLUMNS)}
			headerRowClassName="bg-muted"
			headerVariant="caps"
			emptyState={{ title: "No pipeline runs yet", description: "" }}
			framed
		/>
	),
};
