import { ChartLabel } from "../ChartLabel/ChartLabel";
import type { ReactNode } from "react";

import {
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkFocusClass,
	chartToneColor,
	useChartProduct,
	type ChartTone,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { ChartLegend } from "../ChartLegend/ChartLegend";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type DotPlotGroup = { label: string; tone?: ChartTone };

export type DotPlotRow = {
	label: string;
	/** One value per group, in the order of `groups` */
	values: [number, number];
	/** The text shown as the value. Defaults to the formatted value of the `focus` group. */
	display?: ReactNode;
	onAsk?: () => void;
};

export interface DotPlotProps {
	/** Names the chart for screen readers */
	label: string;
	/** The two groups compared. `dot-plot` defaults them to focus, context; `dumbbell` to context, focus. */
	groups: [DotPlotGroup, DotPlotGroup];
	rows: DotPlotRow[];
	/** The scale's ends. Default to 0 and the largest value. */
	min?: number;
	max?: number;
	/** `dot-plot` names the groups in a legend with the label beside the track; `dumbbell` puts label and value over the track. */
	variant?: "dot-plot" | "dumbbell";
	/** Turns a value into its text. Defaults to `String`. */
	format?: (value: number) => string;
	className?: string;
}

/**
 * Two dots per row on one scale, joined by a line. Past 8 rows it keeps the
 * ones that moved most, in the order given.
 */
export function DotPlot({
	label,
	groups,
	rows,
	min = 0,
	max,
	variant = "dot-plot",
	format = String,
	className,
}: DotPlotProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const dumbbell = variant === "dumbbell";
	const tones: [ChartTone, ChartTone] = [
		groups[0].tone ?? (dumbbell ? "context" : "focus"),
		groups[1].tone ?? (dumbbell ? "focus" : "context"),
	];
	const colors = tones.map((tone) => chartToneColor(tone, product));
	const limit = chartLimits.dotPlot.items;
	const change = (row: DotPlotRow) => Math.abs(row.values[1] - row.values[0]);
	const kept =
		rows.length > limit
			? new Set([...rows].sort((a, b) => change(b) - change(a)).slice(0, limit))
			: null;
	const shown = kept ? rows.filter((row) => kept.has(row)) : rows;
	const top = max ?? Math.max(min, ...shown.flatMap((row) => row.values));
	const span = top - min;
	const position = (value: number) =>
		span <= 0 ? 0 : Math.min(100, Math.max(0, ((value - min) / span) * 100));
	const shownGroup = tones[0] === "focus" || tones[1] !== "focus" ? 0 : 1;
	const dot = dumbbell ? "size-3.5" : "size-3";

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="dot-plot"
			className={cn(chartGroupClass, "flex flex-col gap-2", className)}
		>
			{!dumbbell && (
				<ChartLegend
					size="sm"
					className="gap-x-4 pb-2"
					items={groups.map((group, index) => ({
						label: group.label,
						color: colors[index] ?? colors[0] ?? "",
					}))}
				/>
			)}
			<ul className={cn("flex flex-col", dumbbell ? "gap-6" : "gap-2")}>
				{shown.map((row, index) => {
					const delay = Math.min(index, 12) * 30;
					const [a, b] = row.values;
					const low = Math.min(position(a), position(b));
					const high = Math.max(position(a), position(b));
					const value = (
						<ChartValue
							onAsk={row.onAsk}
							askLabel={`Ask about ${row.label}`}
							className="text-body text-foreground"
						>
							{row.display ?? format(row.values[shownGroup])}
						</ChartValue>
					);
					const track = (
						<div
							aria-hidden
							className={cn(
								"relative flex items-center",
								dumbbell ? "h-3.5 w-full" : "h-3 min-w-0 grow"
							)}
						>
							<span className="h-px w-full bg-accent" />
							<span className="absolute inset-x-1.5 inset-y-0">
								<MotionArrivalMark
									kind="draw-x"
									live={live}
									delay={delay}
									className={cn(
										"absolute h-0.5 bg-chart-context",
										dumbbell ? "top-1.5" : "top-1.25"
									)}
									style={{ left: `${low}%`, width: `${high - low}%` }}
								/>
								{[a, b].map((point, pointIndex) => (
									<MotionArrivalMark
										key={pointIndex}
										kind="pop"
										live={live}
										delay={delay}
										className={cn(
											"absolute top-0 -translate-x-1/2 rounded-full",
											dot
										)}
										style={{
											left: `${position(point)}%`,
											backgroundColor: colors[pointIndex],
										}}
									/>
								))}
							</span>
						</div>
					);
					const content = dumbbell ? (
						<div className="flex flex-col gap-3">
							<div className="flex items-baseline justify-between gap-4">
								<ChartLabel className="text-body font-medium text-foreground">
									{row.label}
								</ChartLabel>
								{value}
							</div>
							{track}
						</div>
					) : (
						<div className="flex h-9 items-center gap-4">
							<ChartLabel className="w-25 shrink-0 text-body font-medium text-foreground">
								{row.label}
							</ChartLabel>
							{track}
							<span className="shrink-0">{value}</span>
						</div>
					);
					return (
						<li key={index}>
							<ChartTooltip
								title={row.label}
								rows={groups.map((group, groupIndex) => ({
									label: group.label,
									value: format(row.values[groupIndex] ?? 0),
									color: colors[groupIndex],
								}))}
							>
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
						</li>
					);
				})}
			</ul>
		</figure>
	);
}
