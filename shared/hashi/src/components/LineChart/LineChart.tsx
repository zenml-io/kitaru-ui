"use client";

import { ChartLabel } from "../ChartLabel/ChartLabel";
import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";

import {
	chartCategoryColor,
	chartFocusTextColor,
	chartLimits,
	chartToneColor,
	useChartProduct,
	type ChartTone,
} from "../../lib/chart";
import { entrance } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type LineChartSeries = {
	label: string;
	/** One value per x label. `null` is a gap in the line, not a zero. */
	values: (number | null)[];
	/** The one line the chart is about: the rest turn stone and lose their labels */
	focus?: boolean;
	/** Colors the line by meaning instead of by its place in the list */
	tone?: ChartTone;
};

export interface LineChartProps {
	label: string;
	/** The points in time, in order */
	xLabels: string[];
	/** Up to five lines. Past five, set a `focus` instead: without one, only the first five draw. */
	series: LineChartSeries[];
	/** Pins the y scale; defaults to the data's own range */
	min?: number;
	max?: number;
	/** Turns a value into its label text. Defaults to `String`. */
	format?: (value: number) => string;
	/** What the values measure, e.g. "Pass rate". Names the hover card; defaults to the x label. */
	tooltipTitle?: string;
	/** Opens the chat about a series from its end value */
	onAsk?: (series: string) => void;
	/** `sm` is the short plot for a panel of small multiples */
	size?: "md" | "sm";
	className?: string;
}

/** Plot height in px (`h-55`, `h-24`): the label spreading below works in these units. */
const HEIGHTS = { md: 220, sm: 96 };
/** Keeps the top and bottom lines, their caps and markers inside the plot */
const INSET = 12;
/** A direct label's line height (`text-label`) */
const LABEL_GAP = 16;

/**
 * Moves label centers apart to at least `gap`, keeping their order and
 * staying within `[low, high]` where there is room. Returns them in input order.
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

function lastPoint(values: (number | null)[], count: number) {
	for (let i = Math.min(values.length, count) - 1; i >= 0; i--) {
		const value = values[i];
		if (value !== null && value !== undefined) return { index: i, value };
	}
	return null;
}

/**
 * One line per series over time, each named at its right end (Paper S5). A
 * `focus` series turns the rest into stone context. Hover, or arrow keys once
 * focused, reads the values at one point in time.
 */
export function LineChart({
	label,
	xLabels,
	series: allSeries,
	min,
	max,
	format = String,
	tooltipTitle,
	onAsk,
	size = "md",
	className,
}: LineChartProps) {
	const HEIGHT = HEIGHTS[size];
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const clipId = `line-clip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	const [active, setActive] = useState<{
		index: number;
		series: number;
	} | null>(null);

	const hasFocus = allSeries.some((series) => series.focus);
	const series = hasFocus
		? allSeries
		: allSeries.slice(0, chartLimits.line.series);
	const count = xLabels.length;

	const colors = series.map((item, index) => {
		if (hasFocus)
			return chartToneColor(item.focus ? "focus" : "context", product);
		return item.tone
			? chartToneColor(item.tone, product)
			: chartCategoryColor(index);
	});

	const values = series.flatMap((item) =>
		item.values
			.slice(0, count)
			.filter((value): value is number => value !== null && value !== undefined)
	);
	let low = min ?? Math.min(...values);
	let high = max ?? Math.max(...values);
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
	const toX = (index: number) =>
		count <= 1 ? 50 : (index / (count - 1)) * 100;

	const paths = series.map((item) => {
		let d = "";
		let open = false;
		for (let i = 0; i < count; i++) {
			const value = item.values[i];
			if (value === null || value === undefined) {
				open = false;
				continue;
			}
			const next = item.values[i + 1];
			const point = `${toX(i)},${toY(value)}`;
			if (open) d += `L${point}`;
			else {
				d += `M${point}`;
				// A lone point between gaps still shows, as a round cap
				if (i === count - 1 || next === null || next === undefined) d += "h0";
			}
			open = true;
		}
		return d;
	});

	const ends = series.map((item) => lastPoint(item.values, count));
	const labelled = series
		.map((item, index) => ({ item, index, end: ends[index] }))
		.filter(
			(
				entry
			): entry is typeof entry & { end: { index: number; value: number } } =>
				entry.end !== null && (!hasFocus || Boolean(entry.item.focus))
		);
	const labelYs = spreadLabels(
		labelled.map((entry) => toY(entry.end.value)),
		LABEL_GAP,
		LABEL_GAP / 2,
		HEIGHT - LABEL_GAP / 2
	);

	// Drawn last, so the focus line sits on top of the context
	const drawOrder = series
		.map((_, index) => index)
		.sort(
			(a, b) =>
				Number(series[a].focus ?? false) - Number(series[b].focus ?? false)
		);

	const valueAt = (seriesIndex: number, index: number) => {
		const value = series[seriesIndex]?.values[index];
		return value === null || value === undefined ? null : value;
	};

	const defaultSeries = Math.max(
		0,
		series.findIndex((item) => item.focus)
	);

	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		if (count === 0) return;
		const rect = event.currentTarget.getBoundingClientRect();
		const fraction =
			rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0;
		const index = Math.min(
			count - 1,
			Math.max(0, Math.round(fraction * (count - 1)))
		);
		const pointerY = event.clientY - rect.top;
		let nearest = defaultSeries;
		let distance = Infinity;
		series.forEach((_, seriesIndex) => {
			const value = valueAt(seriesIndex, index);
			if (value === null) return;
			const gap = Math.abs(toY(value) - pointerY);
			if (gap < distance) {
				distance = gap;
				nearest = seriesIndex;
			}
		});
		setActive({ index, series: nearest });
	};

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (count === 0) return;
		if (event.key === "Escape") {
			setActive(null);
			return;
		}
		const step =
			event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
		if (!step) return;
		event.preventDefault();
		const from = active?.index ?? (step > 0 ? -1 : count);
		const index = Math.min(count - 1, Math.max(0, from + step));
		setActive({ index, series: active?.series ?? defaultSeries });
	};

	// The highlighted variant reads one line; the plain one reads every line at that point
	const ringed = active
		? hasFocus
			? [active.series]
			: series.map((_, index) => index)
		: [];
	const markers = ringed.flatMap((seriesIndex) => {
		const value = active ? valueAt(seriesIndex, active.index) : null;
		return value === null ? [] : [{ seriesIndex, value }];
	});

	let card: {
		title: string;
		mono: boolean;
		rows: { label: string; value: string; color: string; mono: boolean }[];
	} | null = null;
	if (active) {
		const xLabel = xLabels[active.index];
		if (hasFocus) {
			const value = valueAt(active.series, active.index);
			if (value !== null)
				card = {
					title: series[active.series].label,
					mono: true,
					rows: [
						{
							label: tooltipTitle ?? xLabel,
							value: format(value),
							color: colors[active.series],
							mono: false,
						},
					],
				};
		} else if (markers.length > 0) {
			card = {
				title: tooltipTitle ?? xLabel,
				mono: false,
				rows: [...markers]
					.sort((a, b) => b.value - a.value)
					.map(({ seriesIndex, value }) => ({
						label: series[seriesIndex].label,
						value: format(value),
						color: colors[seriesIndex],
						mono: true,
					})),
			};
		}
	}
	const anchorY = markers.length
		? Math.min(...markers.map((marker) => toY(marker.value)))
		: HEIGHT / 2;
	const activeX = active ? toX(active.index) : 0;

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="line-chart"
			className={cn("flex w-full min-w-0", className)}
		>
			<ul className="sr-only">
				{series.map((item) => (
					<li key={item.label}>
						{item.label}:{" "}
						{xLabels
							.map((xLabel, index) => {
								const value = item.values[index];
								return value === null || value === undefined
									? null
									: `${xLabel} ${format(value)}`;
							})
							.filter(Boolean)
							.join(", ")}
					</li>
				))}
			</ul>
			<div
				tabIndex={count > 0 ? 0 : undefined}
				aria-label={count > 0 ? label : undefined}
				onPointerMove={onPointerMove}
				onPointerLeave={() => setActive(null)}
				onKeyDown={onKeyDown}
				onBlur={() => setActive(null)}
				className={cn(
					"relative min-w-0 flex-1 rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card",
					size === "sm" ? "h-24" : "h-55"
				)}
			>
				<svg
					aria-hidden
					viewBox={`0 0 100 ${HEIGHT}`}
					preserveAspectRatio="none"
					className="absolute inset-0 size-full overflow-visible"
				>
					<defs>
						<clipPath id={clipId}>
							<MotionArrivalMark
								kind="draw-x"
								live={live}
								render={
									<rect
										x={-2}
										y={-INSET}
										width={104}
										height={HEIGHT + INSET * 2}
									/>
								}
							/>
						</clipPath>
					</defs>
					<g clipPath={`url(#${clipId})`}>
						{drawOrder.map((index) => (
							<path
								key={index}
								d={paths[index]}
								fill="none"
								stroke={colors[index]}
								strokeWidth={hasFocus ? (series[index].focus ? 2.5 : 1.5) : 2}
								strokeLinecap="round"
								strokeLinejoin="round"
								vectorEffect="non-scaling-stroke"
							/>
						))}
					</g>
				</svg>
				{active && (
					<div
						aria-hidden
						className="pointer-events-none absolute inset-y-0 border-l border-dashed border-chart-context"
						style={{ left: `${activeX}%` }}
					/>
				)}
				{markers.map(({ seriesIndex, value }) => (
					<span
						key={seriesIndex}
						aria-hidden
						className={cn(
							"pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-card",
							hasFocus &&
								!series[seriesIndex].focus &&
								"border-tertiary-foreground"
						)}
						style={{
							left: `${activeX}%`,
							top: toY(value),
							borderColor:
								hasFocus && !series[seriesIndex].focus
									? undefined
									: colors[seriesIndex],
						}}
					/>
				))}
				{card && (
					// Follows the pointer, so it is placed here rather than by `ChartTooltip`.
					// Classes copied from `ChartTooltip`'s popup; keep the two in step.
					<div
						role="status"
						className={cn(
							"pointer-events-none absolute z-10 flex w-max max-w-xs min-w-32 flex-col gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-label",
							activeX > 60 ? "-translate-x-full -ml-3" : "ml-3",
							anchorY > HEIGHT / 2 ? "-translate-y-full -mt-3" : "mt-3"
						)}
						style={{ left: `${activeX}%`, top: anchorY }}
					>
						<span
							className={cn(
								"font-medium text-foreground",
								card.mono && "font-mono font-medium tracking-tight"
							)}
						>
							{card.title}
						</span>
						{card.rows.map((row) => (
							<span
								key={row.label}
								className="flex items-center justify-between gap-4"
							>
								<span className="flex items-center gap-1.5">
									<span
										aria-hidden
										className="size-2.5 shrink-0 rounded-xs"
										style={{ backgroundColor: row.color }}
									/>
									<span
										className={cn(
											"text-muted-foreground",
											row.mono && "font-mono font-medium tracking-tight"
										)}
									>
										{row.label}
									</span>
								</span>
								<span className="font-mono font-medium text-foreground tabular-nums">
									{row.value}
								</span>
							</span>
						))}
					</div>
				)}
			</div>
			<div
				className={cn(
					"relative shrink-0",
					size === "sm" ? "h-24 w-28" : "h-55 w-40"
				)}
			>
				{labelled.map((entry, rank) => {
					const focused = hasFocus && entry.item.focus;
					return (
						<MotionArrivalMark
							key={entry.item.label}
							kind="fade"
							live={live}
							delay={entrance.drawX * 1000}
							className={cn(
								"absolute inset-x-0 flex -translate-y-1/2 gap-1.5 pl-4 font-mono font-medium tracking-tight text-label whitespace-nowrap text-foreground",
								focused && "font-medium"
							)}
							style={{
								top: labelYs[rank],
								color: focused ? chartFocusTextColor(product) : undefined,
							}}
						>
							<ChartLabel>{entry.item.label}</ChartLabel>
							<ChartValue
								onAsk={onAsk ? () => onAsk(entry.item.label) : undefined}
								askLabel={
									onAsk
										? `${entry.item.label} ${format(entry.end.value)}`
										: undefined
								}
								className="shrink-0"
							>
								{format(entry.end.value)}
							</ChartValue>
						</MotionArrivalMark>
					);
				})}
			</div>
		</figure>
	);
}
