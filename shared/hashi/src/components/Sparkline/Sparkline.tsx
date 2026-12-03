"use client";

import { useId } from "react";

import {
	chartToneColor,
	chartMarkFocusClass,
	useChartProduct,
	type ChartTone,
} from "../../lib/chart";
import { entrance } from "../../lib/motion";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	ChartTooltip,
	type ChartTooltipRow,
} from "../ChartTooltip/ChartTooltip";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export interface SparklineProps {
	label: string;
	/** In order, oldest first */
	values: number[];
	tone?: ChartTone;
	/** With it, the whole line is one focusable mark that shows this card */
	tooltip?: { title: string; rows: ChartTooltipRow[] };
	className?: string;
}

/** Plot height in px (`h-8`) */
const HEIGHT = 32;
/** Keeps the end dot and the line caps inside the plot */
const INSET = 4;

/**
 * A small trend line with a dot on its last value, for a table or list row
 * (Paper S5). The caller sizes its width and shows the row's label and number.
 */
export function Sparkline({
	label,
	values,
	tone = "focus",
	tooltip,
	className,
}: SparklineProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const clipId = `spark-clip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	const color = chartToneColor(tone, product);

	let low = Math.min(...values);
	let high = Math.max(...values);
	if (high === low) {
		low -= 1;
		high += 1;
	}
	const toY = (value: number) =>
		INSET + ((high - value) / (high - low)) * (HEIGHT - INSET * 2);
	const toX = (index: number) =>
		values.length <= 1 ? 100 : (index / (values.length - 1)) * 100;
	const points = values.map((value, index) => `${toX(index)},${toY(value)}`);
	const last = values.at(-1);

	const plot = (
		<div
			tabIndex={tooltip ? 0 : undefined}
			data-chart-mark={tooltip ? "" : undefined}
			aria-label={tooltip ? label : undefined}
			className={cn(
				"relative h-8 w-full rounded-xs",
				tooltip && chartMarkFocusClass
			)}
		>
			{values.length > 0 && (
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
								render={<rect x={-2} y={0} width={104} height={HEIGHT} />}
							/>
						</clipPath>
					</defs>
					<path
						clipPath={`url(#${clipId})`}
						d={`M${points.join("L")}${points.length === 1 ? "h0" : ""}`}
						fill="none"
						stroke={color}
						strokeWidth={2}
						strokeLinecap="round"
						strokeLinejoin="round"
						vectorEffect="non-scaling-stroke"
					/>
				</svg>
			)}
			{last !== undefined && (
				<MotionArrivalMark
					kind="pop"
					live={live}
					delay={entrance.drawX * 1000}
					aria-hidden
					className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
					style={{ left: "100%", top: toY(last), backgroundColor: color }}
				/>
			)}
		</div>
	);

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="sparkline"
			className={cn("w-full min-w-0 pr-1", className)}
		>
			<span className="sr-only">{values.join(", ")}</span>
			{tooltip ? (
				<ChartTooltip title={tooltip.title} rows={tooltip.rows}>
					{plot}
				</ChartTooltip>
			) : (
				plot
			)}
		</figure>
	);
}
