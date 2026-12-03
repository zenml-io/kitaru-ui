import { Fragment } from "react";
import type * as React from "react";

import { Checkbox } from "@zenml/hashi/primitives/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@zenml/hashi/primitives/empty";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@zenml/hashi/primitives/table";
import {
	ChevronDown,
	ChevronRight,
	ChevronsUpDown,
	ChevronUp,
	Ellipsis,
	Inbox,
} from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export interface ColumnDef {
	key: string;
	label: string;
	defaultVisible: boolean;
	defaultWidth: number;
	/** Extra classes for this column's header cell only — e.g. "normal-case
	 * font-mono" for evaluator-name headers that must not be uppercased.
	 * Headers clip to one line per row, so "whitespace-normal" here will not
	 * wrap one. */
	headerClassName?: string;
	/** Second header line under the label — e.g. an evaluator qualifier
	 * ("relevance" under "answer-grade"). Renders smaller, regular weight and
	 * normal-case regardless of the header row's own uppercase/tracking, in
	 * the header's own colour, so a qualifier reads as prose not another
	 * kicker. Clips to the column width like the label above it, and repeats as
	 * its `title` so a clipped one stays readable. */
	headerHint?: string;
	/** Draws a left border on this column's th + td — marks a column-group
	 * boundary (e.g. fixed columns vs evaluator columns). */
	separatorBefore?: boolean;
	/** Extra classes for this column's body cell (td) only — e.g. banded
	 * evaluation columns pairing padding/stretch with `separatorBefore`. */
	cellClassName?: string;
	/** Turns the header label into a sort control. Needs the `sort` prop —
	 * without it there is nowhere to hold the state, so the flag is ignored. */
	sortable?: boolean;
	/** Renders the label to screen readers only — for lanes that carry no
	 * visible heading, like row actions or a chevron. Give a real `label`
	 * anyway: a blank header cell is an unnamed column (axe
	 * `empty-table-header`), not a tidy one. */
	labelHidden?: boolean;
	/** False leaves the column out of resizing when the table has a resize
	 * handler: a fluid column that takes up the slack, or a fixed lane. */
	resizable?: boolean;
	/** Names the column group this column belongs to. Adjacent columns sharing
	 * a group get one spanning cell above them in a second header row — e.g.
	 * an evaluation name over its baseline/candidate/delta lanes. Columns with
	 * no group span both rows. Adding a group to any column switches the whole
	 * header to two rows. */
	group?: string;
	/** Extra classes for this column's group cell — e.g. `font-mono` for a
	 * group named after a user-supplied identifier. */
	groupClassName?: string;
}

export type SortDirection = "asc" | "desc";

/** Controlled sort state. One column at a time; multi-sort is out of scope. */
export interface DataTableSort {
	/** Column `key` currently sorted, or null when the table is unsorted. */
	key: string | null;
	direction: SortDirection;
	/** Receives the clicked column's key. Cycling asc/desc and reordering the
	 * rows belong to the caller — the table only reports the intent. */
	onSortChange: (key: string) => void;
}

/**
 * Controlled row expansion: a leading chevron column, and `renderExpanded`
 * dropped into one full-width cell beneath the row. Expanded content rarely
 * shares the parent's columns, so it gets a span rather than cells.
 */
export interface DataTableExpansion<T> {
	/** Rows with nothing to disclose keep the lane's width but draw no
	 * chevron — a control that toggles nothing reads as broken. Defaults to
	 * every row being expandable. */
	canExpand?: (row: T) => boolean;
	isExpanded: (row: T) => boolean;
	onToggle: (row: T) => void;
	renderExpanded: (row: T) => React.ReactNode;
	/** Names the row in the toggle's accessible label — "Show runs of X". */
	label: (row: T) => string;
}

export interface DataColumnDef<T> extends ColumnDef {
	render: (row: T) => React.ReactNode;
}

export interface RowActionItem {
	label: string;
	action: string;
	destructive?: boolean;
}

export interface EmptyStateProps {
	title: string;
	description: string;
	action?: React.ReactNode;
	/** Replaces the inbox glyph in the icon tile, e.g. a search mark for a filter with no match. */
	icon?: React.ReactNode;
}

/** Opt-in row selection: a leading checkbox column with a select-all header. */
export interface DataTableSelection<T> {
	isSelected: (row: T) => boolean;
	/** Controls whether an individual row may be selected. */
	canSelect?: (row: T) => boolean;
	onToggleRow: (row: T, selected: boolean) => void;
	onToggleAll: (selected: boolean) => void;
	allSelected: boolean;
	/** Disables the header checkbox when no rows can be selected. */
	selectAllDisabled?: boolean;
	/** Some but not all rows selected — renders the header checkbox indeterminate. */
	someSelected: boolean;
	/** Accessible name of a row's checkbox. Defaults to "Select row". */
	rowLabel?: (row: T) => string;
	/** Shows the header select-all checkbox. On by default; off keeps the lane
	 * and drops the box, for lists whose rows are picked one at a time. */
	selectAll?: boolean;
}

export interface DataTableProps<T> {
	rows: T[];
	rowKey: (row: T) => string;
	columns: DataColumnDef<T>[];
	visibleColumns: Set<string>;
	/** Omit both to opt out of resizing — columns then size to content, which
	 * is what tables without a resize affordance want. */
	columnWidths?: Record<string, number>;
	getResizeHandler?: (key: string) => (e: React.MouseEvent) => void;
	/** Controlled sort state. Columns opt in with `sortable`. */
	sort?: DataTableSort;
	/** Controlled row expansion, with the disclosure content per row. */
	expansion?: DataTableExpansion<T>;
	/** Makes the whole row a click target — navigation, typically. Inner
	 * links, checkboxes and the actions menu stop the event themselves. */
	onRowClick?: (row: T) => void;
	/** Splits the body into runs of rows that share a key, each led by a group
	 * head. Groups keep the order their key first appears in, and rows keep
	 * their order inside a group, so sorting stays the caller's. */
	groupBy?: (row: T) => string;
	/** Content of a group head's full-width cell. Defaults to the key and the
	 * row count. */
	renderGroupHead?: (key: string, rows: T[]) => React.ReactNode;
	/** Per-row classes, for state the table does not model itself — the
	 * currently-open row of a list that drives a detail pane, say. */
	rowClassName?: (row: T) => string | undefined;
	rowActions?: RowActionItem[];
	onRowAction?: (action: string, row: T) => void;
	emptyState: EmptyStateProps;
	/** Wraps the table in the bordered/rounded card frame Paper boards use. */
	framed?: boolean;
	selection?: DataTableSelection<T>;
	/** Extra classes for the header row — e.g. "bg-muted" for the tinted
	 * header treatment some boards draw. */
	headerRowClassName?: string;
	/** Freezes the selection checkbox + first visible column while the rest
	 * of the table scrolls horizontally in its own overflow container. */
	stickyIdentity?: boolean;
	/** Freezes the trailing row-actions column at the right edge. */
	stickyActions?: boolean;
	/** Keeps the header at the top of whatever scrolls the rows. The rule
	 * under it is drawn on each cell (a collapsed row border scrolls away
	 * with the row); recolor it with `[&>th]:after:bg-…` in
	 * `headerRowClassName`. Not for column groups or frozen columns, which
	 * scroll in their own container. */
	stickyHeader?: boolean;
	/** Lets a table wider than its container overflow into the element that
	 * scrolls around it (a list's scroll area) instead of clipping, so it
	 * scrolls sideways there. The sticky header and frozen first column hold
	 * against that element, so they combine here. A flexible column (width 0)
	 * keeps at least 160px. */
	spill?: boolean;
}

export function DataTable<T>({
	rows,
	rowKey,
	columns,
	visibleColumns,
	columnWidths,
	getResizeHandler,
	sort,
	expansion,
	groupBy,
	renderGroupHead,
	onRowClick,
	rowClassName,
	rowActions,
	onRowAction,
	emptyState,
	framed = false,
	selection,
	headerRowClassName,
	stickyIdentity = false,
	stickyActions = false,
	stickyHeader = false,
	spill = false,
}: DataTableProps<T>) {
	const renderedColumns = columns.filter((c) => visibleColumns.has(c.key));
	const hasRowActions = !!rowActions && rowActions.length > 0;
	// Every lane that can carry a cell, so an expanded row and the empty state
	// span the full width whichever optional columns are switched on.
	const columnCount =
		renderedColumns.length +
		(selection ? 1 : 0) +
		(expansion ? 1 : 0) +
		(hasRowActions ? 1 : 0);
	// Frozen header cells paint with bg-inherit (header rows are opaque and
	// never hover-tinted); body cells use STICKY_CELL_BG below. Rows still
	// need a solid base so scrolled content disappears under the frozen edge.
	const sticky = stickyIdentity || stickyActions;
	// The checkbox column is 8px left pad + 16px box + 0 right pad (the table
	// primitive strips pr on checkbox cells), so the frozen first data column
	// starts 24px in — the same lane as SELECT_LANE below, whichever width a
	// brand gives it. Measured, not derived: a mismatched offset opens a
	// see-through sliver between the frozen cells.
	const identityLeftClass = selection ? "left-(--table-select-lane)" : "left-0";

	const groups = groupRuns(renderedColumns);
	// EVERY LANE HAS TO NAME ITS WIDTH, because the table is `table-fixed`.
	// The control lanes used to say `w-px` and mean "min-content", which auto
	// layout obliged; fixed layout takes the 1px literally and the checkbox
	// spills out of its cell.
	const leadingWidth = `calc(${expansion ? EXPAND_LANE : 0}px + ${selection ? SELECT_LANE : "0px"})`;
	// What the table asks for when it cannot have the whole width. Under
	// `table-fixed` a table with more columns than room does not overflow, it
	// crushes — so the sum of the declared widths becomes the floor, and the
	// container's own `overflow-x-auto` takes over from there. Below it the
	// columns share out the space they have; above it they keep their widths
	// and the table scrolls, which is what it did before.
	const minWidth = `calc(${leadingWidth} + ${
		(hasRowActions ? ACTIONS_LANE : 0) +
		renderedColumns.reduce(
			(total, c) =>
				total +
				(columnWidths?.[c.key] ?? (c.defaultWidth || (spill ? 160 : 0))),
			0
		)
	}px)`;
	const widthOf = (c: ColumnDef) => columnWidths?.[c.key] ?? c.defaultWidth;
	const headerRowClass = cn(
		"text-2xs text-foreground font-semibold tracking-wider uppercase",
		sticky && "bg-card",
		headerRowClassName
	);
	// Lanes that precede the data columns and so must be skipped over by the
	// group row — each spans both header rows.
	const leadingLanes = (expansion ? 1 : 0) + (selection ? 1 : 0);

	const table = (
		<div className={cn(sticky && !spill && "overflow-x-auto")}>
			{/* THE TABLE IS AS WIDE AS ITS CONTAINER AND NOT ONE PIXEL WIDER.
			    Under the browser's default `auto` layout a column is as wide as
			    its content, so a single long value widened its own column until
			    every column after it sat off the right edge — for every row in
			    the table, not just the offending one. It also made `truncate` in
			    a cell do nothing, there being no width to truncate against.
			    Fixed layout hands each column the width it declares in
			    `defaultWidth`, so a long value clips instead of shoving. */}
			<Table
				className="table-fixed"
				style={{ minWidth }}
				// A scrolling container would become the header's sticky ancestor
				// and never move, so it clips sideways instead
				containerClassName={
					spill
						? "overflow-visible"
						: stickyHeader
							? "overflow-x-clip"
							: undefined
				}
			>
				<TableHeader
					className={cn(
						stickyHeader &&
							"[&_th]:after:bg-border [&_th]:sticky [&_th]:top-0 [&_th]:z-20 [&_th]:bg-inherit [&_th]:after:pointer-events-none [&_th]:after:absolute [&_th]:after:inset-x-0 [&_th]:after:bottom-0 [&_th]:after:h-px [&_tr]:border-b-0"
					)}
				>
					{groups && (
						// The group row loses its own bottom rule so the two rows read
						// as one banded header rather than two stacked ones.
						<TableRow className={cn(headerRowClass, "border-b-0")}>
							{/* THE GROUP ROW CARRIES THE WIDTHS, because it is the first
							    row and fixed layout reads the first row. The second row
							    below only holds the grouped columns, so anything declared
							    there alone would never be seen. A run spanning several
							    columns takes their widths added up. */}
							{leadingLanes > 0 && (
								<TableHead
									colSpan={leadingLanes}
									rowSpan={2}
									style={{ width: leadingWidth }}
								>
									<span className="sr-only">Row controls</span>
								</TableHead>
							)}
							{groups.map((run, i) =>
								run.name === undefined ? (
									// An ungrouped column has no group name to show, so its own
									// label spans both rows. A blank cell here would be an
									// unnamed header (axe `empty-table-header`).
									run.columns.map((c) => (
										<TableHead
											key={c.key}
											rowSpan={2}
											className={cn(
												"relative overflow-hidden font-semibold",
												c.separatorBefore && "border-border border-l",
												c.headerClassName
											)}
											style={{ width: widthOf(c) }}
										>
											<SortableLabel column={c} sort={sort} />
										</TableHead>
									))
								) : (
									<TableHead
										key={`${run.name}-${i}`}
										colSpan={run.columns.length}
										scope="colgroup"
										className={cn(
											"overflow-hidden pb-0",
											run.lead.separatorBefore && "border-border border-l",
											run.lead.groupClassName
										)}
										style={{
											width: run.columns.reduce(
												(total, c) => total + widthOf(c),
												0
											),
										}}
									>
										<span className="block truncate">{run.name}</span>
									</TableHead>
								)
							)}
							{hasRowActions && (
								<TableHead rowSpan={2} style={{ width: ACTIONS_LANE }}>
									<span className="sr-only">Actions</span>
								</TableHead>
							)}
						</TableRow>
					)}
					<TableRow className={cn(headerRowClass, groups && "[&>th]:pt-0")}>
						{!groups && expansion && (
							<TableHead className="pr-0" style={{ width: EXPAND_LANE }}>
								<span className="sr-only">Expand</span>
							</TableHead>
						)}
						{!groups && selection && (
							// translate-y-0 cancels the primitive's 2px checkbox nudge,
							// which off-centers the block checkbox in the h-10 header.
							<TableHead
								data-lane="select"
								className={cn(
									"pl-(--table-select-pad) [&>[role=checkbox]]:translate-y-0",
									stickyIdentity && "sticky left-0 z-10 bg-inherit",
									// The corner sits above both the header and the frozen column
									spill && stickyIdentity && stickyHeader && "z-30!"
								)}
								style={{ width: SELECT_LANE }}
							>
								{selection.selectAll === false ? (
									<span className="sr-only">Select</span>
								) : (
									<Checkbox
										aria-label="Select all rows"
										// Base UI renders an inline <span>; block sizes it AND lets
										// the cell's vertical-align center it without baseline drift.
										// The white surface keeps the box visible on tinted headers
										// (input-contrast rule); checked/indeterminate fills outrank it.
										className="block bg-white dark:bg-input/30"
										checked={selection.allSelected}
										disabled={selection.selectAllDisabled}
										indeterminate={selection.someSelected}
										onCheckedChange={(checked) =>
											selection.onToggleAll(checked === true)
										}
									/>
								)}
							</TableHead>
						)}
						{renderedColumns
							.filter((c) => !groups || c.group !== undefined)
							.map((c, i) => (
								<TableHead
									key={c.key}
									className={cn(
										// The weight has to sit on the cell: the primitive's own
										// `font-medium` on th outranks anything inherited from the
										// header row, so the row's `font-semibold` never lands.
										// `overflow-hidden` because that th is `whitespace-nowrap` with
										// nothing to clip it: a long header spills over its neighbour.
										"relative overflow-hidden font-semibold",
										c.separatorBefore && "border-border border-l",
										stickyIdentity &&
											i === 0 &&
											cn("sticky z-10 bg-inherit", identityLeftClass),
										spill &&
											stickyIdentity &&
											stickyHeader &&
											i === 0 &&
											"z-30!",
										c.headerClassName
									)}
									// Always emitted now, not only when a caller supplies
									// `columnWidths`. `defaultWidth` was dead config — declared
									// on every column in the repo, read by nothing — and it is
									// exactly what fixed layout needs.
									style={{ width: widthOf(c) }}
								>
									{c.headerHint ? (
										<span className="flex flex-col gap-0.5">
											<SortableLabel column={c} sort={sort} />
											{/* Inherits the header's colour rather than muting: the
											    qualifier is part of the same heading, and a second
											    colour in the header row reads as a second rank.
											    Size, weight and case carry the hierarchy instead. */}
											<span
												className="truncate text-2xs font-normal tracking-normal normal-case"
												title={c.headerHint}
											>
												{c.headerHint}
											</span>
										</span>
									) : (
										<SortableLabel column={c} sort={sort} />
									)}
									{getResizeHandler && c.resizable !== false && (
										<div
											className="absolute top-0 right-0 bottom-0 w-1 cursor-col-resize hover:bg-foreground/10"
											onMouseDown={getResizeHandler(c.key)}
										/>
									)}
								</TableHead>
							))}
						{!groups && hasRowActions && (
							<TableHead
								className={cn(
									stickyActions && "sticky right-0 z-10 bg-inherit"
								)}
								style={{ width: ACTIONS_LANE }}
							>
								<span className="sr-only">Actions</span>
							</TableHead>
						)}
					</TableRow>
				</TableHeader>
				<TableBody>
					{(groupBy ? groupRows(rows, groupBy) : [{ key: null, rows }]).map(
						(group) => (
							<Fragment
								key={group.key === null ? "rows" : `group:${group.key}`}
							>
								{group.key !== null && (
									<TableRow
										data-group-head=""
										className="h-9 border-muted bg-secondary"
									>
										<TableCell colSpan={columnCount} className="p-0">
											<div className="flex items-center gap-2 px-5">
												{renderGroupHead ? (
													renderGroupHead(group.key, group.rows)
												) : (
													<>
														<span className="text-body font-semibold text-foreground">
															{group.key}
														</span>
														<span className="text-body text-tertiary-foreground">
															{group.rows.length}
														</span>
													</>
												)}
											</div>
										</TableCell>
									</TableRow>
								)}
								{group.rows.map((row) => {
									const expanded = expansion?.isExpanded(row) ?? false;
									return (
										<Fragment key={rowKey(row)}>
											<DataTableRow
												row={row}
												renderedColumns={renderedColumns}
												rowActions={rowActions}
												onRowAction={onRowAction}
												selection={selection}
												expansion={expansion}
												expanded={expanded}
												onRowClick={onRowClick}
												rowClassName={rowClassName}
												stickyIdentity={stickyIdentity}
												stickyActions={stickyActions}
												identityLeftClass={identityLeftClass}
											/>
											{expanded && (
												// p-0 so the disclosure owns its own padding, and the row
												// keeps no hover tint — it is content, not a target.
												<TableRow className="hover:bg-transparent">
													<TableCell colSpan={columnCount} className="p-0">
														{expansion?.renderExpanded(row)}
													</TableCell>
												</TableRow>
											)}
										</Fragment>
									);
								})}
							</Fragment>
						)
					)}
				</TableBody>
			</Table>
		</div>
	);

	const tableWithEmpty = (
		<>
			{table}

			{rows.length === 0 && (
				<Empty className="gap-4 py-16">
					{/* The table's empty is a quiet line of text: a bare 14px icon, a
					    14px title and a 12px description, from the type scale */}
					<EmptyHeader className="gap-1">
						<EmptyMedia className="mb-2.5 text-muted-foreground [&_svg]:size-3.5">
							{emptyState.icon ?? <Inbox />}
						</EmptyMedia>
						<EmptyTitle className="text-body tracking-normal">
							{emptyState.title}
						</EmptyTitle>
						<EmptyDescription className="text-label">
							{emptyState.description}
						</EmptyDescription>
					</EmptyHeader>
					{emptyState.action}
				</Empty>
			)}
		</>
	);

	if (framed) {
		return (
			// `overflow-clip` rounds the table's corners without turning the
			// card into a scroll container, whose Flexbox min-height drops to 0.
			<div className="overflow-clip rounded-lg border border-border bg-card">
				{tableWithEmpty}
			</div>
		);
	}

	return tableWithEmpty;
}

/** Buckets rows by key in first-seen order, keeping each bucket's row order. */
function groupRows<T>(rows: T[], groupBy: (row: T) => string) {
	const buckets = new Map<string, T[]>();
	for (const row of rows) {
		const key = groupBy(row);
		const bucket = buckets.get(key);
		if (bucket) bucket.push(row);
		else buckets.set(key, [row]);
	}
	return Array.from(buckets, ([key, bucketRows]) => ({
		key: key as string | null,
		rows: bucketRows,
	}));
}

/**
 * Collapses columns into runs of adjacent same-group columns, so each run can
 * become one spanning cell. Returns null when no column declares a group —
 * the header then stays a single row, byte-identical to before.
 */
function groupRuns<T>(columns: DataColumnDef<T>[]) {
	if (!columns.some((c) => c.group)) return null;

	// `lead` is the run's first column, held separately so the group cell can
	// read the run's border and styling without indexing back into a list the
	// type does not know is non-empty.
	const runs: {
		name: string | undefined;
		lead: DataColumnDef<T>;
		columns: DataColumnDef<T>[];
	}[] = [];
	for (const column of columns) {
		const last = runs.at(-1);
		if (last && last.name === column.group) last.columns.push(column);
		else runs.push({ name: column.group, lead: column, columns: [column] });
	}
	return runs;
}

/**
 * A column label, made a sort control when the column opts in and the table
 * has somewhere to keep the state. Typographically inert so it inherits the
 * header row's micro-label treatment — a button carries UA styles that reset
 * `font` and `text-transform`, which would otherwise opt the one sortable
 * label out of the row it sits in.
 */
function SortableLabel<T>({
	column,
	sort,
}: {
	column: DataColumnDef<T>;
	sort?: DataTableSort;
}) {
	if (column.labelHidden)
		return <span className="sr-only">{column.label}</span>;
	// The cell clips; the label carries the ellipsis that says it was cut, and a
	// `title` so a clipped header stays readable — callers ship non-resizable
	// columns, so there is otherwise no way back to the full text.
	if (!column.sortable || !sort)
		return (
			<span className="block truncate" title={column.label}>
				{column.label}
			</span>
		);

	const active = sort.key === column.key;
	const SortIcon = !active
		? ChevronsUpDown
		: sort.direction === "asc"
			? ChevronUp
			: ChevronDown;

	return (
		<button
			type="button"
			onClick={(event) => {
				event.stopPropagation();
				sort.onSortChange(column.key);
			}}
			aria-label={`Sort by ${column.label}`}
			className={cn(
				"[letter-spacing:inherit] [text-transform:inherit] [font:inherit]",
				"focus-visible:ring-ring/50 -mx-1 inline-flex max-w-full items-center gap-1 rounded-sm px-1 outline-none focus-visible:ring-2",
				// Sort state rides on the chevron and the label's weight; the
				// colour stays put so the row of headers reads as one.
				active ? "[&>svg]:opacity-100" : "[&>svg]:opacity-40"
			)}
		>
			{/* `truncate` is load-bearing twice over: its overflow:hidden also
			    resolves this flex item's min-width:auto to 0, which is what lets
			    the label shrink instead of shoving the chevron out of the cell. */}
			<span
				className={cn("truncate", active && "font-bold")}
				title={column.label}
			>
				{column.label}
			</span>
			<SortIcon aria-hidden className="size-3 shrink-0" />
		</button>
	);
}

// Sticky body cells cannot use bg-inherit: the row's hover tint is
// translucent, so inheriting it paints the tint twice in the frozen region
// (and lets scrolled content show through). Instead they paint opaque
// state-matched backgrounds — the hover value is the same accent/30-over-card
// composite the browser produces for the rest of the row.
const STICKY_CELL_BG =
	"bg-card group-hover/row:bg-[color-mix(in_oklab,var(--color-accent)_30%,var(--color-card))] group-data-[selected]/row:bg-muted";

/**
 * The control lanes, in pixels, because `table-fixed` gives a column exactly
 * the width it is told and nothing back for content that does not fit.
 *
 * Chevron: 8px left pad + 16px icon + 8px right. Checkbox: 8px + 16px + 0,
 * since the primitive strips the right pad on checkbox cells — the same 24
 * `identityLeftClass` freezes against. Actions: what the lane already said.
 */
const EXPAND_LANE = 32;
const SELECT_LANE = "var(--table-select-lane)";
const ACTIONS_LANE = 50;

function DataTableRow<T>({
	row,
	renderedColumns,
	rowActions,
	onRowAction,
	selection,
	expansion,
	expanded = false,
	onRowClick,
	rowClassName,
	stickyIdentity = false,
	stickyActions = false,
	identityLeftClass = "left-0",
}: {
	row: T;
	renderedColumns: DataColumnDef<T>[];
	rowActions?: RowActionItem[];
	onRowAction?: (action: string, row: T) => void;
	selection?: DataTableSelection<T>;
	expansion?: DataTableExpansion<T>;
	expanded?: boolean;
	onRowClick?: (row: T) => void;
	rowClassName?: (row: T) => string | undefined;
	stickyIdentity?: boolean;
	stickyActions?: boolean;
	identityLeftClass?: string;
}) {
	const selected = selection?.isSelected(row) ?? false;
	return (
		<TableRow
			className={cn(
				"hover:bg-accent/30",
				onRowClick && "cursor-pointer",
				rowClassName?.(row),
				// The parent of an open disclosure keeps its rule: dropping it
				// would let the row and its content read as one block.
				expanded && "bg-secondary",
				(stickyIdentity || stickyActions) && "group/row bg-card"
			)}
			data-selected={selected || undefined}
			onClick={onRowClick ? () => onRowClick(row) : undefined}
		>
			{expansion && (
				// The lane is kept even for rows that cannot expand, so the columns
				// beside it stay aligned — only the control goes.
				<TableCell className="pr-0">
					{expansion.canExpand?.(row) === false ? null : (
						/* A real button, not a handler on the row: the row can carry a
						   link and a menu, which a <button> may not contain. */
						<button
							type="button"
							aria-expanded={expanded}
							aria-label={`${expanded ? "Hide" : "Show"} details of ${expansion.label(row)}`}
							onClick={(event) => {
								event.stopPropagation();
								expansion.onToggle(row);
							}}
							className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground"
						>
							<ChevronRight
								aria-hidden
								className={cn(
									"size-4 transition-transform",
									expanded && "rotate-90"
								)}
							/>
						</button>
					)}
				</TableCell>
			)}
			{selection && (
				<TableCell
					data-lane="select"
					className={cn(
						"pl-(--table-select-pad)",
						stickyIdentity && cn("sticky left-0 z-10", STICKY_CELL_BG)
					)}
				>
					<Checkbox
						aria-label={selection.rowLabel?.(row) ?? "Select row"}
						className="block"
						checked={selected}
						disabled={selection.canSelect?.(row) === false}
						onClick={(event) => event.stopPropagation()}
						onCheckedChange={(checked) =>
							selection.onToggleRow(row, checked === true)
						}
					/>
				</TableCell>
			)}
			{renderedColumns.map((c, i) => (
				<TableCell
					key={c.key}
					className={
						cn(
							// Clips rather than spills. The cell has a real width now, so
							// a value too big for it has to go somewhere — and painting
							// over the next column is the one answer nobody wants. Cell
							// content still supplies its own `truncate` for the ellipsis;
							// this is only the guarantee that a forgotten one is ugly
							// rather than broken.
							"overflow-hidden",
							i > 0 && "text-(length:--data-table-cell-size)",
							c.separatorBefore && "border-border border-l",
							stickyIdentity &&
								i === 0 &&
								cn("sticky z-10", identityLeftClass, STICKY_CELL_BG),
							c.cellClassName
						) || undefined
					}
				>
					{c.render(row)}
				</TableCell>
			))}
			{rowActions && rowActions.length > 0 && (
				<TableCell
					className={cn(
						stickyActions && cn("sticky right-0 z-10", STICKY_CELL_BG)
					)}
				>
					<DataTableRowActions
						actions={rowActions}
						onAction={(a) => onRowAction?.(a, row)}
					/>
				</TableCell>
			)}
		</TableRow>
	);
}

/**
 * Row-level actions menu. Byte-for-byte the same markup as the app's
 * `RowActions` component (`src/components/dashboard/row-actions.tsx`),
 * inlined here so `DataTable` has no app-code import.
 */
function DataTableRowActions({
	actions,
	onAction,
}: {
	actions: RowActionItem[];
	onAction: (action: string) => void;
}) {
	const destructive = actions.filter((a) => a.destructive);
	const normal = actions.filter((a) => !a.destructive);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<IconButton
						icon={<Ellipsis className="h-4 w-4" />}
						label="Row actions"
						variant="ghost"
						size="icon"
						tooltipSide="bottom"
						onClick={(e: React.MouseEvent) => e.stopPropagation()}
					/>
				}
			/>
			<DropdownMenuContent align="end" className="w-[160px]">
				{normal.map((item) => (
					<DropdownMenuItem
						key={item.action}
						onClick={(e) => {
							e.stopPropagation();
							onAction(item.action);
						}}
					>
						{item.label}
					</DropdownMenuItem>
				))}
				{destructive.length > 0 && <DropdownMenuSeparator />}
				{destructive.map((item) => (
					<DropdownMenuItem
						key={item.action}
						variant="destructive"
						onClick={(e) => {
							e.stopPropagation();
							onAction(item.action);
						}}
					>
						{item.label}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
