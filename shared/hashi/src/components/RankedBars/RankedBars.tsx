import { ChartLabel } from "../ChartLabel/ChartLabel";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import {
	CHART_OTHER_LABEL,
	chartExtent,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkColor,
	chartMarkFocusClass,
	chartToneColor,
	foldOther,
	formatChartCount,
	useChartProduct,
	type ChartPalette,
	type ChartTone,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	ChartTooltip,
	type ChartTooltipRow,
} from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type RankedBarsRow = {
	label: string;
	/** A sequence shown in mono with an arrow between steps, in place of `label` */
	path?: string[];
	value: number;
	/** The whole this row is a part of: drawn as a context bar under the `value` bar */
	total?: number;
	/** The text shown as the value. Defaults to the formatted count. */
	display?: ReactNode;
	/** The bar's color, over the palette's */
	tone?: ChartTone;
	tooltip?: ChartTooltipRow[];
	onAsk?: () => void;
};

export interface RankedBarsProps {
	/** Names the chart for screen readers */
	label: string;
	rows: RankedBarsRow[];
	/** Where the bar colors come from. Defaults to `focus`: stone bars, plus any row toned `focus`. */
	palette?: ChartPalette;
	/** `stacked` puts the label over its bar; `inline` puts label, bar and value on one line. */
	layout?: "stacked" | "inline";
	/** Draws each bar on a track. Without one the value sits at the end of the bar. */
	track?: boolean;
	/** The scale's maximum. Defaults to the largest value or total. */
	max?: number;
	/** A position on the scale, drawn as a vertical tick across every row. Use with `max`. */
	baseline?: number;
	/** Sorts largest first and folds past 8 rows into "Other", last. Turn off when order is the data. */
	sort?: boolean;
	/** A line above the rows */
	heading?: string;
	/** The tooltip's title for a row. Defaults to its label. */
	tooltipTitle?: (row: RankedBarsRow) => string;
	className?: string;
}

const rowText = (row: RankedBarsRow) => row.path?.join(" to ") ?? row.label;

function mergeOther(rows: RankedBarsRow[]): RankedBarsRow {
	const [first] = rows;
	if (rows.length === 1 && first) return { ...first, tone: "context" };
	const hasTotal = rows.every((row) => row.total != null);
	return {
		label: CHART_OTHER_LABEL,
		value: rows.reduce((sum, row) => sum + row.value, 0),
		total: hasTotal
			? rows.reduce((sum, row) => sum + (row.total ?? 0), 0)
			: undefined,
		tone: "context",
	};
}

/** The rows in reading order: largest first, and the eighth row on folded into one "Other" at the end. */
function arrange(rows: RankedBarsRow[]): RankedBarsRow[] {
	const limit = chartLimits.rankedBars.rows;
	const given = rows.filter((row) => row.label === CHART_OTHER_LABEL);
	const rest = rows.filter((row) => row.label !== CHART_OTHER_LABEL);
	const room = given.length > 0 ? limit - 1 : limit;
	const kept = foldOther(
		rest,
		room,
		(row) => row.value,
		(extra) => mergeOther(extra.slice())
	);
	const folded = kept.length > 0 && rest.length > room ? kept.pop() : undefined;
	const others = [...given, ...(folded ? [folded] : [])];
	return others.length > 0 ? [...kept, mergeOther(others)] : kept;
}

/**
 * Bars on one scale, largest first with "Other" last. Four reads of the same
 * idea: label over a track, a focus inside its total, a shared baseline tick,
 * or a path as the label.
 */
export function RankedBars({
	label,
	rows,
	palette = "focus",
	layout = "stacked",
	track = true,
	max,
	baseline,
	sort = true,
	heading,
	tooltipTitle = rowText,
	className,
}: RankedBarsProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const shown = sort ? arrange(rows) : rows;
	const scale =
		max ?? Math.max(0, ...shown.flatMap((row) => [row.value, row.total ?? 0]));
	const inline = layout === "inline";
	const hasTotal = shown.some((row) => row.total != null);
	const withTick = baseline != null;

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="ranked-bars"
			className={cn(chartGroupClass, "flex flex-col gap-2", className)}
		>
			{heading && (
				<span className="pb-2 text-body font-medium text-foreground">
					{heading}
				</span>
			)}
			<ul
				className={cn(
					"flex flex-col",
					inline ? "gap-2" : track ? "gap-4" : "gap-5"
				)}
			>
				{shown.map((row, index) => {
					const delay = Math.min(index, 12) * 30;
					const color = chartMarkColor({
						palette,
						index,
						count: shown.length,
						tone: row.tone,
						product,
					});
					const barColor = hasTotal
						? chartToneColor(row.tone ?? "focus", product)
						: color;
					const value = (
						<ChartValue
							onAsk={row.onAsk}
							askLabel={`Ask about ${rowText(row)}`}
							className="text-body text-foreground"
						>
							{row.display ?? formatChartCount(row.value)}
						</ChartValue>
					);
					const bar = (
						<div
							className={cn(
								"relative flex w-full min-w-0 items-center",
								withTick ? "h-5" : track ? "h-3" : "h-4"
							)}
						>
							<span
								aria-hidden
								className={cn(
									"flex w-full rounded-xs",
									track ? "h-3 bg-accent" : "h-4"
								)}
							>
								{hasTotal && row.total != null ? (
									<MotionArrivalMark
										kind="draw-x"
										live={live}
										delay={delay}
										className="flex h-3 rounded-xs bg-chart-context"
										style={{ width: `${chartExtent(row.total, scale)}%` }}
									>
										<span
											className="h-3 rounded-xs"
											style={{
												width: `${row.total > 0 ? Math.min(100, (row.value / row.total) * 100) : 0}%`,
												backgroundColor: barColor,
											}}
										/>
									</MotionArrivalMark>
								) : (
									<MotionArrivalMark
										kind="draw-x"
										live={live}
										delay={delay}
										className={cn("rounded-xs", track ? "h-3" : "h-4")}
										style={{
											width: `${chartExtent(row.value, scale)}%`,
											backgroundColor: barColor,
										}}
									/>
								)}
							</span>
							{withTick && (
								<MotionArrivalMark
									kind="pop"
									live={live}
									aria-hidden
									className="absolute top-0 -ml-px h-5 w-0.5 bg-foreground"
									style={{ left: `${chartExtent(baseline, scale)}%` }}
								/>
							)}
						</div>
					);
					const labelNode = row.path ? (
						<span className="flex flex-wrap items-center gap-x-1.5 font-mono text-body font-medium tracking-tight text-foreground">
							<span className="sr-only">{rowText(row)}</span>
							{row.path.map((step, stepIndex) => (
								<span
									key={stepIndex}
									aria-hidden
									className="flex items-center gap-1.5"
								>
									{stepIndex > 0 && (
										<ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
									)}
									{step}
								</span>
							))}
						</span>
					) : (
						<ChartLabel
							className={cn(
								"text-body font-medium text-foreground",
								hasTotal && "font-mono tracking-tight"
							)}
						>
							{row.label}
						</ChartLabel>
					);
					const content = inline ? (
						<div className="flex h-8 items-center gap-4">
							<span className="w-30 min-w-0 shrink-0">{labelNode}</span>
							{track ? (
								<>
									{bar}
									<span className="shrink-0">{value}</span>
								</>
							) : (
								<div className="flex min-w-0 grow items-center gap-3">
									<EndBar
										row={row}
										scale={scale}
										live={live}
										delay={delay}
										color={color}
									/>
									<span className="shrink-0">{value}</span>
								</div>
							)}
						</div>
					) : track ? (
						<div className="flex flex-col gap-1.5">
							<div className="flex items-baseline justify-between gap-4">
								{labelNode}
								{value}
							</div>
							{bar}
						</div>
					) : (
						<div className="flex flex-col gap-3">
							{labelNode}
							<div className="flex items-center gap-3">
								<EndBar
									row={row}
									scale={scale}
									live={live}
									delay={delay}
									color={color}
								/>
								<span className="shrink-0">{value}</span>
							</div>
						</div>
					);
					return (
						<li key={index}>
							{row.tooltip ? (
								<ChartTooltip title={tooltipTitle(row)} rows={row.tooltip}>
									<div
										tabIndex={0}
										data-chart-mark
										className={cn(
											"rounded-xs",
											chartMarkClass,
											chartMarkFocusClass
										)}
									>
										{content}
									</div>
								</ChartTooltip>
							) : (
								content
							)}
						</li>
					);
				})}
			</ul>
		</figure>
	);
}

/** A bar with no track, leaving room at its end for the value. */
function EndBar({
	row,
	scale,
	live,
	delay,
	color,
}: {
	row: RankedBarsRow;
	scale: number;
	live: boolean;
	delay: number;
	color: string;
}) {
	return (
		<MotionArrivalMark
			kind="draw-x"
			live={live}
			delay={delay}
			aria-hidden
			className="h-4 shrink-0 rounded-xs"
			style={{
				width: `calc((100% - 4rem) * ${chartExtent(row.value, scale) / 100})`,
				backgroundColor: color,
			}}
		/>
	);
}
