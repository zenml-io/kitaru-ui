"use client";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	chartFocusTextColor,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkFocusClass,
	chartToneColor,
	useChartProduct,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type DotStripPoint = {
	id: string;
	value: number;
	highlight?: boolean;
	/** Shown in the tooltip in place of the value */
	label?: string;
};

export interface DotStripProps {
	label: string;
	points: DotStripPoint[];
	/** Start of the line. Defaults to 0. */
	min?: number;
	/** End of the line. Defaults to the largest value. */
	max?: number;
	/** Names the value in the tooltip */
	unit?: string;
	tooltipTitle?: string;
	className?: string;
}

const COLUMNS = 32;
const STEP = 15;
const BASE = 112;

export type StackedDot = { id: string; column: number; level: number };

/** Puts each point in a column of the line and stacks the ones that share it upward. */
export function stackDots(
	points: readonly { id: string; value: number }[],
	min: number,
	max: number
): StackedDot[] {
	const span = max - min;
	const heights = new Map<number, number>();
	return points.map((point) => {
		const ratio = span > 0 ? (point.value - min) / span : 0;
		const column = Math.min(
			COLUMNS - 1,
			Math.max(0, Math.floor(ratio * COLUMNS))
		);
		const level = heights.get(column) ?? 0;
		heights.set(column, level + 1);
		return { id: point.id, column, level };
	});
}

/**
 * One dot per item on a number line, equal values stacked upward. Takes at
 * most 100 dots (`chartLimits.dotStrip`): with more, use `Histogram`.
 */
export function DotStrip({
	label,
	points: allPoints,
	min = 0,
	max,
	unit,
	tooltipTitle,
	className,
}: DotStripProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const points = allPoints.slice(0, chartLimits.dotStrip.dots);
	const end = max ?? Math.max(min, ...points.map((point) => point.value));
	const stacked = stackDots(points, min, end);
	const tallest = Math.max(0, ...stacked.map((dot) => dot.level + 1));

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="dot-strip"
			className={cn(
				chartGroupClass,
				"relative border-b border-divider",
				className
			)}
			style={{ height: Math.max(BASE, tallest * STEP + 12) }}
		>
			{points.map((point, index) => {
				const dot = stacked[index];
				const dotColor = chartToneColor(
					point.highlight ? "focus" : "context",
					product
				);
				const mark = (
					<MotionArrivalMark
						kind="pop"
						live={live}
						delay={Math.min(index, 12) * 30}
						className="block size-3 rounded-full"
						style={{ backgroundColor: dotColor }}
					/>
				);
				return (
					<div
						key={point.id}
						className="absolute -ml-1.5"
						style={{
							left: `${((dot.column + 0.5) / COLUMNS) * 100}%`,
							bottom: 4 + dot.level * STEP,
						}}
					>
						{point.highlight ? (
							<ChartTooltip
								title={tooltipTitle ?? label}
								rows={[
									{
										label: unit ?? "Value",
										value: point.label ?? point.value,
										color: dotColor,
									},
									{ label: "Scale", value: `${min}–${end}` },
								]}
							>
								<span
									tabIndex={0}
									data-chart-mark=""
									aria-label={`${unit ?? "Value"} ${point.label ?? point.value}`}
									className={cn(
										"block rounded-full",
										chartMarkClass,
										chartMarkFocusClass
									)}
									style={{ color: chartFocusTextColor(product) }}
								>
									{mark}
								</span>
							</ChartTooltip>
						) : (
							<span aria-hidden>{mark}</span>
						)}
					</div>
				);
			})}
		</figure>
	);
}
