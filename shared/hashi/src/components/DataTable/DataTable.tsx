import { Fragment, useEffect, useRef } from "react";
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
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";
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

import { useResizableColumns } from "@zenml/hashi/hooks/use-resizable-columns";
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
	/** "end" holds the column at the right edge while the table scrolls
	 * sideways: for a row menu rendered as a column. Give it to the last
	 * column only. */
	pinned?: "end";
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
	/** Lets every column be dragged wider or narrower, with the widths held
	 * here. For a table that keeps its own widths, pass `columnWidths` and
	 * `getResizeHandler` instead. */
	resizable?: boolean;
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
	/** Holds the `rowActions` lane at the right edge while the table scrolls
	 * sideways. On by default; false lets it scroll with the row. */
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
	/** "caps" brings back the 10px uppercase semibold header (and 14px cells)
	 * for boards that still draw it. The default is the product header: 12px
	 * regular sentence case in tertiary ink, the sorted column medium in ink. */
	headerVariant?: "label" | "caps";
	/** The table's accessible name, on the `<table>` itself. */
	"aria-label"?: string;
	"aria-labelledby"?: string;
}

/**
 * A row's one link, stretched over the row from its first cell. The row's
 * cells sit under it (`pointer-events-none` on their wrapper); a control in a
 * cell takes the pointer back with `pointer-events-auto relative z-10`.
 */
export const tableRowLinkClass =
	"pointer-events-auto absolute inset-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** Finds a row's stretched link by the classes `tableRowLinkClass` gives it. */
const ROW_LINK_SELECTOR = ":is(a, button).absolute.inset-0";

/**
 * For something raised above a row's link only to show a tooltip: hands its
 * click on to the row's link, modifier keys and all, so the row still opens.
 * Does nothing outside a row with a stretched link.
 */
export function pressRowLink(event: React.MouseEvent<HTMLElement>) {
	const link = event.currentTarget
		.closest("tr")
		?.querySelector<HTMLElement>(ROW_LINK_SELECTOR);
	if (!link || link.contains(event.currentTarget)) return;
	// Inside a link or button of its own, that control takes the click
	if (event.currentTarget.parentElement?.closest("a, button")) return;
	// A drag that selected text is not a press
	const selection = window.getSelection();
	if (
		selection &&
		!selection.isCollapsed &&
		selection.containsNode(event.currentTarget, true)
	)
		return;
	event.stopPropagation();
	link.dispatchEvent(new MouseEvent("click", event.nativeEvent));
}

/** How far the table fades out toward an edge it runs past, in px. */
const FADE_WIDTH = 40;

/**
 * Fades the table out at each edge it runs past, in whatever scrolls it: its
 * own container or, for a `spill` table, the list's scroll area. At a bare
 * edge the table itself is masked; under a pinned row menu the lane paints
 * the fade instead (PINNED_END_CELL), so its controls stay clear of it. `start` false leaves the leading edge
 * alone, for a frozen first column.
 */
function useOverflowFades(start: boolean) {
	const rootRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const root = rootRef.current;
		const table = root?.querySelector("table");
		if (!root || !table) return;
		let scroller: HTMLElement = document.documentElement;
		for (let node = table.parentElement; node; node = node.parentElement) {
			const overflow = getComputedStyle(node).overflowX;
			if (overflow === "auto" || overflow === "scroll") {
				scroller = node;
				break;
			}
		}
		const page = scroller === document.documentElement;
		const update = () => {
			const tableBox = table.getBoundingClientRect();
			const left = page
				? 0
				: scroller.getBoundingClientRect().left + scroller.clientLeft;
			const right = left + scroller.clientWidth;
			const lastHead = table.querySelector("thead tr")?.lastElementChild;
			// A sticky header is sticky too, but only a pinned lane holds the
			// right edge
			const pinned =
				lastHead instanceof HTMLElement &&
				getComputedStyle(lastHead).position === "sticky" &&
				getComputedStyle(lastHead).right === "0px"
					? lastHead.offsetWidth
					: 0;
			// Stops in the table's own coordinates: the visible window moves
			// across it as it scrolls
			const from = left - tableBox.left;
			const to = right - tableBox.left - pinned;
			const stops: string[] = [];
			if (start && from > 1) {
				stops.push(`transparent ${from}px`, `#000 ${from + FADE_WIDTH}px`);
			}
			const more = tableBox.right - right > 1;
			// Beside a pinned lane the lane paints the fade, in its row's colour
			if (more && pinned === 0) {
				stops.push(`#000 ${to - FADE_WIDTH}px`, `transparent ${to}px`);
			}
			root.toggleAttribute("data-fade-end", more && pinned > 0);
			table.style.maskImage =
				stops.length > 0
					? `linear-gradient(to right, ${stops.join(", ")})`
					: "";
		};
		update();
		const target = page ? window : scroller;
		target.addEventListener("scroll", update, { passive: true });
		const observer = new ResizeObserver(update);
		observer.observe(table);
		observer.observe(scroller);
		return () => {
			target.removeEventListener("scroll", update);
			observer.disconnect();
			table.style.maskImage = "";
			root.removeAttribute("data-fade-end");
		};
	}, [start]);
	return rootRef;
}

/** The least room the first column keeps when it is the one taking the spare
 * width: a title and its id stay readable, and the table scrolls sideways
 * past that instead of crushing it. */
const IDENTITY_FLOOR = 280;
const FILL_KEY = "__fill";
const FILL_COLUMN: DataColumnDef<unknown> = {
	key: FILL_KEY,
	label: "",
	labelHidden: true,
	defaultVisible: true,
	defaultWidth: 0,
	resizable: false,
	headerClassName: "p-0",
	cellClassName: "p-0",
	render: () => null,
};

export function DataTable<T>({
	rows,
	rowKey,
	columns,
	visibleColumns,
	columnWidths: givenWidths,
	getResizeHandler: givenResizeHandler,
	resizable = false,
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
	stickyActions = true,
	stickyHeader = false,
	spill = false,
	headerVariant = "label",
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
}: DataTableProps<T>) {
	const own = useResizableColumns(columns);
	const columnWidths =
		givenWidths ?? (resizable ? own.columnWidths : undefined);
	const getResizeHandler =
		givenResizeHandler ?? (resizable ? own.getResizeHandler : undefined);
	const visible = columns.filter((c) => visibleColumns.has(c.key));
	// Once every column has a width of its own nothing takes the spare room,
	// and fixed layout would stretch them all: an empty lane takes it instead,
	// ahead of a pinned row menu. Skip if a caller already marked a column
	// `w-auto` (e.g. a custom filler lane).
	const needsFill =
		!!getResizeHandler &&
		visible.length > 0 &&
		visible.every(
			(c) =>
				(columnWidths?.[c.key] ?? c.defaultWidth) > 0 &&
				!c.headerClassName?.includes("w-auto")
		);
	const fillAt = visible.findIndex((c) => c.pinned === "end");
	const renderedColumns = needsFill
		? [
				...visible.slice(0, fillAt < 0 ? visible.length : fillAt),
				FILL_COLUMN,
				...visible.slice(fillAt < 0 ? visible.length : fillAt),
			]
		: visible;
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
	// Pinned end cells paint their own base (PINNED_END_CELL), so they leave
	// the rows' backgrounds alone.
	const sticky = stickyIdentity;
	const pinActions = hasRowActions && stickyActions;
	const hasPinned =
		pinActions || renderedColumns.some((c) => c.pinned === "end");
	const caps = headerVariant === "caps";
	// The primitive's th sets its own weight and colour, so both go on the cell
	const headCellClass = caps ? "font-semibold" : "text-tertiary-foreground";
	// Above the scrolled header cells, and above a frozen column's corner
	const pinnedHeadClass = stickyHeader
		? PINNED_END_HEAD_STICKY
		: PINNED_END_HEAD;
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
			(total, c, i) =>
				total +
				(columnWidths?.[c.key] ??
					(c.defaultWidth ||
						(c.key === FILL_KEY ? 0 : i === 0 ? IDENTITY_FLOOR : 160))),
			0
		)
	}px)`;
	// A column with no width takes the spare room
	const widthOf = (c: ColumnDef) =>
		(columnWidths?.[c.key] ?? c.defaultWidth) || undefined;
	const headerRowClass = cn(
		caps
			? "text-2xs text-foreground font-semibold tracking-wider uppercase"
			: "text-label font-normal tracking-normal normal-case",
		(sticky || hasPinned) && "bg-card",
		headerRowClassName
	);
	// Lanes that precede the data columns and so must be skipped over by the
	// group row — each spans both header rows.
	const leadingLanes = (expansion ? 1 : 0) + (selection ? 1 : 0);

	const rootRef = useOverflowFades(!stickyIdentity);
	const table = (
		<div
			ref={rootRef}
			className={cn(
				sticky && !spill && "overflow-x-auto",
				caps &&
					"[--data-table-cell-leading:var(--text-sm--line-height)] [--data-table-cell-size:var(--text-sm)]"
			)}
		>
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
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledBy}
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
												"relative overflow-hidden",
												headCellClass,
												c.separatorBefore && "border-border border-l",
												c.pinned === "end" && pinnedHeadClass,
												c.headerClassName
											)}
											style={{ width: widthOf(c) }}
											aria-sort={ariaSortOf(c, sort)}
											aria-hidden={c.key === FILL_KEY || undefined}
										>
											<SortableLabel column={c} sort={sort} caps={caps} />
										</TableHead>
									))
								) : (
									<TableHead
										key={`${run.name}-${i}`}
										colSpan={run.columns.length}
										scope="colgroup"
										className={cn(
											"overflow-hidden pb-0",
											headCellClass,
											run.lead.separatorBefore && "border-border border-l",
											run.lead.groupClassName
										)}
										style={{
											width: run.columns.reduce(
												(total, c) => total + (widthOf(c) ?? 0),
												0
											),
										}}
									>
										<span className="block truncate">{run.name}</span>
									</TableHead>
								)
							)}
							{hasRowActions && (
								<TableHead
									rowSpan={2}
									className={cn(pinActions && pinnedHeadClass)}
									style={{ width: ACTIONS_LANE }}
								>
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
										// The weight and colour have to sit on the cell: the
										// primitive's own `font-medium text-foreground` on th
										// outranks anything inherited from the header row.
										// `overflow-hidden` because that th is `whitespace-nowrap` with
										// nothing to clip it: a long header spills over its neighbour.
										"relative overflow-hidden",
										headCellClass,
										c.separatorBefore && "border-border border-l",
										stickyIdentity &&
											i === 0 &&
											cn("sticky z-10 bg-inherit", identityLeftClass),
										spill &&
											stickyIdentity &&
											stickyHeader &&
											i === 0 &&
											"z-30!",
										c.pinned === "end" && pinnedHeadClass,
										c.headerClassName
									)}
									// Always emitted now, not only when a caller supplies
									// `columnWidths`. `defaultWidth` was dead config — declared
									// on every column in the repo, read by nothing — and it is
									// exactly what fixed layout needs.
									style={{ width: widthOf(c) }}
									aria-sort={ariaSortOf(c, sort)}
									// The filler lane is layout only, with nothing to read
									aria-hidden={c.key === FILL_KEY || undefined}
								>
									{c.headerHint ? (
										<span className="flex flex-col gap-0.5 py-1.5">
											<SortableLabel column={c} sort={sort} caps={caps} />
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
										<SortableLabel column={c} sort={sort} caps={caps} />
									)}
									{getResizeHandler &&
										c.resizable !== false &&
										c.pinned !== "end" && (
											<div
												className="absolute top-0 right-0 bottom-0 w-1 cursor-col-resize hover:bg-foreground/10"
												onMouseDown={getResizeHandler(c.key)}
											/>
										)}
								</TableHead>
							))}
						{!groups && hasRowActions && (
							<TableHead
								className={cn(pinActions && pinnedHeadClass)}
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
												pinActions={pinActions}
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

/** `aria-sort` for the header of the column the table is sorted by. */
function ariaSortOf(column: ColumnDef, sort?: DataTableSort) {
	if (!column.sortable || !sort || sort.key !== column.key) return undefined;
	return sort.direction === "asc" ? "ascending" : "descending";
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
	caps = false,
}: {
	column: DataColumnDef<T>;
	sort?: DataTableSort;
	caps?: boolean;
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
				// product header also turns the sorted column to ink.
				active ? "[&>svg]:opacity-100" : "[&>svg]:opacity-40",
				active && !caps && "text-foreground"
			)}
		>
			{/* `truncate` is load-bearing twice over: its overflow:hidden also
			    resolves this flex item's min-width:auto to 0, which is what lets
			    the label shrink instead of shoving the chevron out of the cell. */}
			<span
				className={cn(
					"truncate",
					active && (caps ? "font-bold" : "font-medium")
				)}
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

// A pinned end cell floats over its row. At rest it paints nothing, so the
// cells scrolling under it read up to the table's edge; while the table runs
// on under it (`data-fade-end` on the root, from useOverflowFades) it is the
// edge's fade, the row's own colour coming in across the lane. Once the row is
// hovered, holds focus or has its menu open, the lane becomes the surface the
// controls sit on: opaque, with a 16px fade on its left so the text under it
// does not cut. A lane holding only a button with a label is that surface
// always, and so is every lane on a screen with no hover.
//
// The surface is two layers under the content, inside the cell's own stacking
// context: one paints the table's ground (`--table-pin-ground`, the card by
// default), one repaints the row's colour over it (rest, hover, selected,
// open, or whatever a caller's `rowClassName` sets). The cell inherits that
// colour for the layers to read and clips it to its text, so it paints none
// of it itself. The three `--lane-*` properties carry the state to both layers.
const PINNED_END_CELL =
	"sticky right-0 z-10 bg-inherit bg-clip-text [--lane-left:0px] [--lane-mask:none] [--lane-opacity:1] before:pointer-events-none before:absolute before:inset-y-0 before:right-0 before:left-(--lane-left) before:-z-2 before:bg-(--table-pin-ground) before:[mask-image:var(--lane-mask)] before:opacity-(--lane-opacity) after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:left-(--lane-left) after:-z-1 after:bg-inherit after:[mask-image:var(--lane-mask)] after:opacity-(--lane-opacity) [[data-fade-end]_&]:overflow-visible! [[data-fade-end]_&]:[--lane-left:-1rem] [[data-fade-end]_&]:[--lane-mask:linear-gradient(to_right,transparent,#000_1rem)] [@media(hover:hover)]:[tr:not(:hover):not(:focus-within)_&:not(:has([data-popup-open],[aria-expanded=true])):not(:has([data-slot=button]:not([data-size^=icon])):not(:has([data-slot=button][data-size^=icon])))]:[--lane-opacity:0] [@media(hover:hover)]:[[data-fade-end]_tr:not(:hover):not(:focus-within)_&:not(:has([data-popup-open],[aria-expanded=true])):not(:has([data-slot=button]:not([data-size^=icon])):not(:has([data-slot=button][data-size^=icon])))]:[--lane-left:0px] [@media(hover:hover)]:[[data-fade-end]_tr:not(:hover):not(:focus-within)_&:not(:has([data-popup-open],[aria-expanded=true])):not(:has([data-slot=button]:not([data-size^=icon])):not(:has([data-slot=button][data-size^=icon])))]:[--lane-mask:linear-gradient(to_right,transparent,#000)] [@media(hover:hover)]:[[data-fade-end]_tr:not(:hover):not(:focus-within)_&:not(:has([data-popup-open],[aria-expanded=true])):not(:has([data-slot=button]:not([data-size^=icon])):not(:has([data-slot=button][data-size^=icon])))]:[--lane-opacity:1]";
// The header's lane holds no label, so it is only the edge's fade
const PINNED_END_HEAD =
	"sticky right-0 z-10 bg-inherit bg-clip-text before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:bg-inherit before:opacity-0 before:[mask-image:linear-gradient(to_right,transparent,#000)] [[data-fade-end]_&]:before:opacity-100";
// A sticky header has rows scrolling up under it, so its lane stays solid and
// grows the surface's own 16px fade
const PINNED_END_HEAD_STICKY =
	"sticky right-0 z-30! bg-inherit before:pointer-events-none before:absolute before:inset-y-0 before:right-full before:w-4 before:bg-inherit before:opacity-0 before:[mask-image:linear-gradient(to_right,transparent,#000)] [[data-fade-end]_&]:overflow-visible! [[data-fade-end]_&]:before:opacity-100";

// The row menu sits 8px off the table's right edge, whatever padding or
// alignment the caller's own cell classes bring. Its icon controls stay out
// of sight until the row is under the pointer, holds focus or has its menu
// open; a screen with no hover shows them all the time. A button with a
// label (Accept, Revoke) is the row's point, so it stays, unless it shares
// the lane with an icon control: then both wait for the row. The lane floats
// above the row's stretched link, so only its controls take the pointer: a
// press anywhere else in it opens the row.
const END_LANE_CELL =
	"pointer-events-none [&_:is(a,button,input,select,textarea,[role=button],[role=checkbox],[role=switch],[tabindex])]:pointer-events-auto pr-2! text-right [&>*:not(button)]:justify-end [@media(hover:hover)]:[&>*:not([data-slot=button]:not([data-size^=icon])):not(:has([data-slot=button]:not([data-size^=icon])))]:opacity-0 [@media(hover:hover)]:has-[[data-slot=button][data-size^=icon]]:[&>*]:opacity-0 [tr:hover_&]:[&>*]:opacity-100! [tr:focus-within_&]:[&>*]:opacity-100! has-[[data-popup-open]]:[&>*]:opacity-100! has-[[aria-expanded=true]]:[&>*]:opacity-100!";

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
	pinActions = false,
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
	pinActions?: boolean;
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
				stickyIdentity && "group/row bg-card"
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
						<Tooltip>
							<TooltipTrigger
								render={
									<button
										type="button"
										aria-expanded={expanded}
										aria-label={`${expanded ? "Hide" : "Show"} details of ${expansion.label(row)}`}
										onClick={(event) => {
											event.stopPropagation();
											expansion.onToggle(row);
										}}
										className="flex cursor-pointer items-center text-muted-foreground hover:text-foreground"
									/>
								}
							>
								<ChevronRight
									aria-hidden
									className={cn(
										"size-4 transition-transform",
										expanded && "rotate-90"
									)}
								/>
							</TooltipTrigger>
							<TooltipContent side="bottom">
								{expanded ? "Hide details" : "Show details"}
							</TooltipContent>
						</Tooltip>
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
							// The row's name reads at 14px, every other cell at 12px
							i === 0
								? "text-cell-lead text-foreground"
								: "text-(length:--data-table-cell-size) leading-(--data-table-cell-leading)",
							c.separatorBefore && "border-border border-l",
							stickyIdentity &&
								i === 0 &&
								cn("sticky z-10", identityLeftClass, STICKY_CELL_BG),
							c.pinned === "end" && cn(PINNED_END_CELL, END_LANE_CELL),
							c.cellClassName
						) || undefined
					}
					aria-hidden={c.key === FILL_KEY || undefined}
				>
					{c.render(row)}
				</TableCell>
			))}
			{rowActions && rowActions.length > 0 && (
				<TableCell className={cn(pinActions && PINNED_END_CELL, END_LANE_CELL)}>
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
