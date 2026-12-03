import {
	chartExtent,
	chartToneColor,
	useChartProduct,
	type ChartTone,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	ChartTooltip,
	type ChartTooltipRow,
} from "../ChartTooltip/ChartTooltip";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export interface InlineBarProps {
	/** Names the bar for screen readers, e.g. "Failure rate" */
	label: string;
	value: number;
	/** The value that fills the track. Defaults to 1, for a rate. */
	max?: number;
	/** What the bar means. Defaults to `focus`. */
	tone?: ChartTone;
	/** A CSS color from `lib/chart`, for a bar graded by rank. Wins over `tone`. */
	color?: string;
	tooltip?: { title: string; rows: ChartTooltipRow[] };
	className?: string;
}

/**
 * A small bar on a track, for a table cell. It fills the cell, so the cell
 * sets its width; the number beside it is the table's own.
 */
export function InlineBar({
	label,
	value,
	max = 1,
	tone = "focus",
	color,
	tooltip,
	className,
}: InlineBarProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLDivElement>();
	const bar = (
		<div
			role="img"
			aria-label={label}
			data-slot="inline-bar"
			tabIndex={tooltip ? 0 : undefined}
			data-chart-mark={tooltip ? "" : undefined}
			className={cn(
				"flex h-2.5 w-full rounded-xs bg-accent",
				tooltip && "outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className
			)}
		>
			<MotionArrivalMark
				kind="draw-x"
				live={live}
				className="h-2.5 rounded-xs"
				style={{
					width: `${chartExtent(value, max)}%`,
					backgroundColor: color ?? chartToneColor(tone, product),
				}}
			/>
		</div>
	);
	return (
		<div ref={ref} className="w-full">
			{tooltip ? (
				<ChartTooltip title={tooltip.title} rows={tooltip.rows}>
					{bar}
				</ChartTooltip>
			) : (
				bar
			)}
		</div>
	);
}
