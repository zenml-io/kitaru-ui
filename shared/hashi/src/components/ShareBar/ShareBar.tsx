import {
	chartGroupClass,
	chartMarkClass,
	chartMarkFocusClass,
	chartToneColor,
	formatChartCount,
	formatChartPercent,
	formatChartShare,
	useChartProduct,
	type ChartTone,
} from "../../lib/chart";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { cn } from "../../lib/utils";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export interface ShareBarProps {
	/** Names the chart for screen readers */
	label: string;
	/** The part */
	value: number;
	/** What the part is of */
	total: number;
	tone?: ChartTone;
	/** `md` shows the number and its total above the bar; `sm` is the bare bar for a table cell. */
	size?: "sm" | "md";
	/** Shows the number and its total ("31 of 214") above the bar. Defaults to true at `md`. */
	showValue?: boolean;
	/** Opens the chat about the number */
	onAsk?: () => void;
	/** The tooltip's title is "<value> of <total>" plus this, e.g. "sessions" */
	unit?: string;
	className?: string;
}

/** A part of a total as one bar on a track, its number above (Paper S1, x of y with share bar). */
export function ShareBar({
	label,
	value,
	total,
	tone = "focus",
	size = "md",
	showValue = size === "md",
	onAsk,
	unit,
	className,
}: ShareBarProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const share = total > 0 ? Math.min(1, value / total) : 0;
	const color = chartToneColor(tone, product);
	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="share-bar"
			className={cn(chartGroupClass, "flex flex-col gap-3", className)}
		>
			{showValue ? (
				<span className="flex items-baseline gap-1.5">
					<ChartValue
						onAsk={onAsk}
						className="text-2xl leading-8 font-semibold text-foreground"
					>
						{formatChartCount(value)}
					</ChartValue>
					<span className="text-body text-muted-foreground-text">
						of {formatChartCount(total)}
					</span>
				</span>
			) : (
				<span className="sr-only">{formatChartShare(value, total)}</span>
			)}
			<div
				className={cn(
					"flex w-full overflow-hidden rounded-xs bg-accent",
					size === "md" ? "h-3" : "h-2"
				)}
			>
				<ChartTooltip
					title={`${formatChartShare(value, total)}${unit ? ` ${unit}` : ""}`}
					rows={[{ label: "Share", value: formatChartPercent(share), color }]}
				>
					<MotionArrivalMark
						kind="draw-x"
						live={live}
						data-chart-mark
						tabIndex={0}
						className={cn(
							"h-full rounded-xs",
							chartMarkClass,
							chartMarkFocusClass
						)}
						style={{ width: `${share * 100}%`, backgroundColor: color }}
					/>
				</ChartTooltip>
			</div>
		</figure>
	);
}
