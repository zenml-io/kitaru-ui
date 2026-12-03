import { ChartLabel } from "../ChartLabel/ChartLabel";
import type { ReactNode } from "react";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	CHART_OTHER_LABEL,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkFocusClass,
	chartOrderedColor,
	foldOther,
	useChartProduct,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import {
	ChartTooltip,
	type ChartTooltipRow,
} from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type FailureMatrixCell = {
	row: string;
	column: string;
	count: number;
	/** Rows of the hover card */
	tooltip?: ChartTooltipRow[];
	/** Opens the chat about this count */
	onAsk?: () => void;
};

export interface FailureMatrixProps {
	/** Names the chart for screen readers */
	label: string;
	/** The to-state of each row */
	rows: string[];
	/** The from-state of each column */
	columns: string[];
	cells: FailureMatrixCell[];
	/** The hover card's title for a cell. Defaults to "row, column". */
	tooltipTitle?: (cell: FailureMatrixCell) => ReactNode;
	className?: string;
}

const RAMP_STEPS = 5;

/** The ordered step of a cell: its share of the largest count, from 1 to 5. */
function rampStep(count: number, max: number) {
	return Math.min(
		RAMP_STEPS,
		Math.max(1, Math.ceil((count / max) * RAMP_STEPS))
	);
}

/** Keeps the `keep` states with the most failures and folds the rest into "Other". */
function foldStates(
	names: string[],
	cells: FailureMatrixCell[],
	axis: "row" | "column"
) {
	const max =
		axis === "row"
			? chartLimits.failureMatrix.rows
			: chartLimits.failureMatrix.columns;
	if (names.length <= max) return { names, fold: new Map<string, string>() };
	const total = (name: string) =>
		cells.reduce(
			(sum, cell) => (cell[axis] === name ? sum + cell.count : sum),
			0
		);
	const kept = foldOther(names, max, total, () => CHART_OTHER_LABEL);
	const keptSet = new Set(kept);
	const fold = new Map<string, string>();
	for (const name of names)
		if (!keptSet.has(name)) fold.set(name, CHART_OTHER_LABEL);
	return { names: kept, fold };
}

/**
 * Failures by from-state (columns) and to-state (rows): each cell's count sits
 * on the product's ordered ramp, empty cells on the track. Holds 6 rows and
 * 6 columns; past that the states with the fewest failures fold into "Other".
 */
export function FailureMatrix({
	label,
	rows,
	columns,
	cells,
	tooltipTitle,
	className,
}: FailureMatrixProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLTableElement>();

	const rowFold = foldStates(rows, cells, "row");
	const columnFold = foldStates(columns, cells, "column");
	const merged = new Map<string, FailureMatrixCell>();
	for (const cell of cells) {
		const row = rowFold.fold.get(cell.row) ?? cell.row;
		const column = columnFold.fold.get(cell.column) ?? cell.column;
		const key = `${row}\u0000${column}`;
		const existing = merged.get(key);
		merged.set(
			key,
			existing
				? {
						...existing,
						count: existing.count + cell.count,
						tooltip: undefined,
						onAsk: undefined,
					}
				: { ...cell, row, column }
		);
	}
	const max = Math.max(0, ...[...merged.values()].map((cell) => cell.count));
	// 5 steps are 1-based here; the ordered color takes a 0-based index.
	// On the zenml ramp step 4 is dark enough for light text, on kitaru only step 5.
	const lightFrom = product === "zenml" ? 4 : 5;

	return (
		<figure
			aria-label={label}
			data-slot="failure-matrix"
			className={cn("m-0", className)}
		>
			<table
				ref={ref}
				className={cn(
					chartGroupClass,
					"w-full table-fixed border-separate border-spacing-1"
				)}
			>
				<thead>
					<tr>
						<td className="w-33.5" />
						{columnFold.names.map((column) => (
							<th
								key={column}
								scope="col"
								className="pb-1 text-left align-bottom font-mono text-label font-medium tracking-tight text-muted-foreground-text"
							>
								<ChartLabel>{column}</ChartLabel>
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rowFold.names.map((row) => (
						<tr key={row}>
							<th
								scope="row"
								className="text-left font-mono text-body font-medium tracking-tight text-foreground"
							>
								<ChartLabel>{row}</ChartLabel>
							</th>
							{columnFold.names.map((column, columnIndex) => {
								const cell = merged.get(`${row}\u0000${column}`);
								if (!cell || cell.count <= 0)
									return (
										<td key={column} className="p-0">
											<span className="block h-10 rounded-xs bg-accent">
												<span className="sr-only">0</span>
											</span>
										</td>
									);
								const step = rampStep(cell.count, max);
								const mark = (
									<span
										tabIndex={0}
										data-chart-mark
										className={cn(
											"flex h-10 items-center justify-center rounded-xs text-body font-medium",
											step >= lightFrom
												? "text-card dark:text-foreground"
												: "text-foreground dark:text-background",
											chartMarkClass,
											chartMarkFocusClass
										)}
										style={{
											backgroundColor: chartOrderedColor(
												step - 1,
												RAMP_STEPS,
												product
											),
										}}
									>
										<ChartValue
											onAsk={cell.onAsk}
											className={cn(cell.onAsk && "decoration-current")}
										>
											{cell.count}
										</ChartValue>
									</span>
								);
								return (
									<td key={column} className="p-0">
										<MotionArrivalMark
											kind="fade"
											live={live}
											delay={Math.min(columnIndex, 12) * 30}
											className="block"
										>
											{cell.tooltip ? (
												<ChartTooltip
													title={
														tooltipTitle
															? tooltipTitle(cell)
															: `${cell.row}, ${cell.column}`
													}
													rows={cell.tooltip}
												>
													{mark}
												</ChartTooltip>
											) : (
												mark
											)}
										</MotionArrivalMark>
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
		</figure>
	);
}
