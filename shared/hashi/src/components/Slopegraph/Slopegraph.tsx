"use client";

import { ChartLabel } from "../ChartLabel/ChartLabel";
import { useId } from "react";

import {
	chartFocusTextColor,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkFocusClass,
	chartToneColor,
	useChartProduct,
} from "../../lib/chart";
import { entrance } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type SlopegraphRow = {
	label: string;
	before: number;
	after: number;
	/** The rows the chart is about; the rest are stone context */
	focus?: boolean;
	onAsk?: () => void;
};

export interface SlopegraphProps {
	label: string;
	/** The first point in time, e.g. "Oct 12" */
	before: string;
	/** The second point in time */
	after: string;
	/** Up to eight; past that, the eight that moved most are kept */
	rows: SlopegraphRow[];
	/** Turns a value into its label text. Defaults to `String`. */
	format?: (value: number) => string;
	className?: string;
}

/** Plot height in px: the label spreading below works in these units. */
const HEIGHT = 220;
/** Keeps the top and bottom dots inside the plot */
const INSET = 20;
/** A label's line height (`text-body`) */
const LABEL_GAP = 20;

/**
 * Moves label centers apart to at least `gap`, keeping their order and
 * staying within `[low, high]` where there is room. Returns them in input
 * order. A copy of the one in `LineChart`.
 */
function spreadLabels(
	ys: number[],
	gap: number,
	low: number,
	high: number
): number[] {
	const order = ys.map((_, index) => index).sort((a, b) => ys[a] - ys[b]);
	const placed = order.map((index) => ys[index]);
	for (let i = 0; i < placed.length; i++) {
		placed[i] = Math.max(placed[i], i === 0 ? low : placed[i - 1] + gap);
	}
	for (let i = placed.length - 1; i >= 0; i--) {
		placed[i] = Math.min(
			placed[i],
			i === placed.length - 1 ? high : placed[i + 1] - gap
		);
	}
	const out = [...ys];
	order.forEach((index, rank) => {
		out[index] = placed[rank];
	});
	return out;
}

/**
 * Items across two points in time, one line each, named at the right end
 * (Paper S5). Focus rows take the product color over stone context.
 */
export function Slopegraph({
	label,
	before,
	after,
	rows: allRows,
	format = String,
	className,
}: SlopegraphProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const clipId = `slope-clip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

	const kept = new Set(
		[...allRows]
			.sort(
				(a, b) => Math.abs(b.after - b.before) - Math.abs(a.after - a.before)
			)
			.slice(0, chartLimits.slopegraph.items)
	);
	const rows = allRows.filter((row) => kept.has(row));

	const values = rows.flatMap((row) => [row.before, row.after]);
	let low = Math.min(...values);
	let high = Math.max(...values);
	if (!Number.isFinite(low) || !Number.isFinite(high)) {
		low = 0;
		high = 1;
	}
	if (high === low) {
		low -= 1;
		high += 1;
	}
	const toY = (value: number) =>
		INSET + ((high - value) / (high - low)) * (HEIGHT - INSET * 2);
	const labelYs = spreadLabels(
		rows.map((row) => toY(row.after)),
		LABEL_GAP,
		LABEL_GAP / 2,
		HEIGHT - LABEL_GAP / 2
	);
	const colorOf = (row: SlopegraphRow) =>
		chartToneColor(row.focus ? "focus" : "context", product);
	// Focus lines draw last, on top of the context
	const drawOrder = rows
		.map((_, index) => index)
		.sort(
			(a, b) => Number(rows[a].focus ?? false) - Number(rows[b].focus ?? false)
		);

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="slopegraph"
			className={cn("flex w-full min-w-0 pl-10", chartGroupClass, className)}
		>
			<div className="relative h-55 min-w-0 flex-1 border-x border-divider">
				<svg
					viewBox={`0 0 100 ${HEIGHT}`}
					preserveAspectRatio="none"
					className="absolute inset-0 size-full overflow-visible"
				>
					<defs>
						<clipPath id={clipId}>
							<MotionArrivalMark
								kind="draw-x"
								live={live}
								render={<rect x={0} y={0} width={100} height={HEIGHT} />}
							/>
						</clipPath>
					</defs>
					{drawOrder.map((index) => {
						const row = rows[index];
						const d = `M0,${toY(row.before)}L100,${toY(row.after)}`;
						return (
							<ChartTooltip
								key={index}
								title={row.label}
								rows={[
									{
										label: before,
										value: format(row.before),
										color: colorOf(row),
									},
									{ label: after, value: format(row.after) },
								]}
							>
								<g
									tabIndex={0}
									data-chart-mark=""
									aria-label={`${row.label}: ${before} ${format(row.before)}, ${after} ${format(row.after)}`}
									className={cn(chartMarkClass, chartMarkFocusClass)}
								>
									<path
										clipPath={`url(#${clipId})`}
										d={d}
										stroke={colorOf(row)}
										strokeWidth={row.focus ? 2.5 : 2}
										vectorEffect="non-scaling-stroke"
									/>
									<path
										aria-hidden
										d={d}
										stroke="transparent"
										strokeWidth={12}
										vectorEffect="non-scaling-stroke"
										className="cursor-default"
									/>
								</g>
							</ChartTooltip>
						);
					})}
				</svg>
				{drawOrder.flatMap((index) => {
					const row = rows[index];
					return [
						{ side: "before", value: row.before, delay: 0 },
						{ side: "after", value: row.after, delay: entrance.drawX * 1000 },
					].map((dot) => (
						<MotionArrivalMark
							key={`${index}-${dot.side}`}
							kind="pop"
							live={live}
							delay={dot.delay}
							aria-hidden
							className={cn(
								"pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full",
								row.focus ? "size-2.5" : "size-2"
							)}
							style={{
								left: dot.side === "before" ? "0%" : "100%",
								top: toY(dot.value),
								backgroundColor: colorOf(row),
							}}
						/>
					));
				})}
			</div>
			<div className="relative h-55 w-2/5 shrink-0">
				{rows.map((row, index) => (
					<MotionArrivalMark
						key={index}
						kind="fade"
						live={live}
						delay={entrance.drawX * 1000}
						className={cn(
							"absolute inset-x-0 flex -translate-y-1/2 gap-1 pl-4 text-body font-medium whitespace-nowrap",
							!row.focus && "text-muted-foreground"
						)}
						style={{
							top: labelYs[index],
							color: row.focus ? chartFocusTextColor(product) : undefined,
						}}
					>
						<ChartValue
							onAsk={row.onAsk}
							askLabel={
								row.onAsk ? `${format(row.after)} ${row.label}` : undefined
							}
							className="shrink-0"
						>
							{format(row.after)}
						</ChartValue>
						<ChartLabel>{row.label}</ChartLabel>
					</MotionArrivalMark>
				))}
			</div>
		</figure>
	);
}
