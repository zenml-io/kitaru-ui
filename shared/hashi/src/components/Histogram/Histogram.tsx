"use client";

import { Fragment, type ReactElement, type ReactNode } from "react";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	chartExtent,
	chartFocusTextColor,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkFocusClass,
	chartMarkColor,
	formatChartCount,
	useChartProduct,
	type ChartPalette,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import {
	ChartTooltip,
	type ChartTooltipRow,
} from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import {
	chartArrivalDelay,
	MotionArrivalMark,
} from "../MotionArrival/MotionArrival";

export type HistogramBin = {
	/** The range or bucket, shown as written: "10-20" */
	label: string;
	value: number;
	/** Shown in place of the value, e.g. "58%" */
	display?: ReactNode;
	/** The one bin the chart is about; its value and label take the focus text color */
	focus?: boolean;
	/** Replaces the tooltip rows */
	tooltip?: ChartTooltipRow[];
	/** Opens the chat about this bin's value */
	onAsk?: () => void;
};

export interface HistogramProps {
	label: string;
	/** In the order given: the order is the data */
	bins: HistogramBin[];
	/** `micro` is a strip of bars with no labels, for a table row */
	layout?: "columns" | "rows" | "micro";
	/** `focus` is stone with the focus bins colored; `ordered` ramps lightest to darkest. Defaults to `focus` for columns, `ordered` for rows and micro. */
	palette?: Extract<ChartPalette, "focus" | "ordered">;
	/** The tooltip's title; a function gets the bin. Defaults to the bin's label. */
	tooltipTitle?: string | ((bin: HistogramBin) => string);
	className?: string;
}

/**
 * The shape of one measure across ordered bins. Draws at most 12 bins
 * (`chartLimits.columns`): with more, switch to a line.
 */
export function Histogram({
	label,
	bins: allBins,
	layout = "columns",
	palette,
	tooltipTitle,
	className,
}: HistogramProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const bins = allBins.slice(0, chartLimits.columns.columns);
	const max = Math.max(0, ...bins.map((bin) => bin.value));
	const resolved = palette ?? (layout === "columns" ? "focus" : "ordered");

	const color = (bin: HistogramBin, index: number) =>
		chartMarkColor({
			palette: resolved,
			index,
			count: bins.length,
			tone: bin.focus ? "focus" : undefined,
			product,
		});

	const tooltip = (
		bin: HistogramBin,
		index: number,
		mark: ReactElement<Record<string, unknown>>
	) => (
		<ChartTooltip
			title={
				typeof tooltipTitle === "function"
					? tooltipTitle(bin)
					: (tooltipTitle ?? bin.label)
			}
			rows={
				bin.tooltip ?? [
					{
						label: bin.label,
						value: bin.display ?? formatChartCount(bin.value),
						color: color(bin, index),
					},
				]
			}
		>
			{mark}
		</ChartTooltip>
	);

	const markProps = {
		tabIndex: 0,
		"data-chart-mark": "",
	};

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="histogram"
			className={cn(
				chartGroupClass,
				layout === "rows" && "flex flex-col gap-2",
				layout === "columns" && "flex items-end gap-4",
				layout === "micro" && "flex h-6 items-end gap-1",
				className
			)}
		>
			{bins.map((bin, index) => {
				const delay = chartArrivalDelay("driftHistogram", Math.min(index, 12));
				const fill = color(bin, index);
				const pct = chartExtent(bin.value, max);
				const text = bin.focus
					? { color: chartFocusTextColor(product) }
					: undefined;
				const value = (
					<ChartValue
						onAsk={bin.onAsk}
						className={cn("text-body", !bin.focus && "text-foreground")}
					>
						<span style={text}>
							{bin.display ?? formatChartCount(bin.value)}
						</span>
					</ChartValue>
				);

				if (layout === "micro")
					return (
						<Fragment key={bin.label}>
							{tooltip(
								bin,
								index,
								<div
									{...markProps}
									className={cn(
										"flex h-6 items-end",
										bins.length > 4 ? "w-2" : "w-9",
										chartMarkClass,
										chartMarkFocusClass
									)}
								>
									<MotionArrivalMark
										kind="grow"
										live={live}
										delay={delay}
										className="min-h-0.5 w-full"
										style={{ height: `${pct}%` }}
									>
										<span
											className="block size-full rounded-xs"
											style={{ backgroundColor: fill }}
										/>
									</MotionArrivalMark>
									<span className="sr-only">
										{bin.label}: {bin.display ?? bin.value}
									</span>
								</div>
							)}
						</Fragment>
					);

				if (layout === "rows")
					return (
						<Fragment key={bin.label}>
							{tooltip(
								bin,
								index,
								<div
									{...markProps}
									className={cn(
										"flex h-8 items-center gap-4 rounded-xs",
										chartMarkClass,
										chartMarkFocusClass
									)}
								>
									<span
										className={cn(
											"w-14 shrink-0 font-mono font-medium tracking-tight text-body tabular-nums",
											!bin.focus && "text-foreground"
										)}
										style={text}
									>
										{bin.label}
									</span>
									<div className="flex min-w-0 flex-1 items-center gap-4">
										<MotionArrivalMark
											kind="draw-x"
											live={live}
											delay={delay}
											className="h-4 min-w-0.5 shrink-0"
											style={{ width: `calc((100% - 4rem) * ${pct / 100})` }}
										>
											<span
												className="block size-full rounded-xs"
												style={{ backgroundColor: fill }}
											/>
										</MotionArrivalMark>
										{value}
									</div>
								</div>
							)}
						</Fragment>
					);

				return (
					<Fragment key={bin.label}>
						{tooltip(
							bin,
							index,
							<div
								{...markProps}
								className={cn(
									"flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xs",
									chartMarkClass,
									chartMarkFocusClass
								)}
							>
								{value}
								<div className="flex h-45 w-full items-end">
									<MotionArrivalMark
										kind="grow"
										live={live}
										delay={delay}
										className="min-h-0.5 w-full"
										style={{ height: `${pct}%` }}
									>
										<span
											className="block size-full rounded-xs"
											style={{ backgroundColor: fill }}
										/>
									</MotionArrivalMark>
								</div>
								<span
									className={cn(
										"font-mono font-medium tracking-tight text-label tabular-nums",
										!bin.focus && "text-muted-foreground-text"
									)}
									style={text}
								>
									{bin.label}
								</span>
							</div>
						)}
					</Fragment>
				);
			})}
		</figure>
	);
}
