import {
	chartGroupClass,
	chartMarkClass,
	chartMarkFocusClass,
	chartOrderedColor,
	chartToneColor,
	formatChartPercent,
	useChartProduct,
	type ChartTone,
} from "../../lib/chart";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { cn } from "../../lib/utils";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export interface RateRangeProps {
	/** Names the chart for screen readers */
	label: string;
	/** The rate, from 0 to 1 */
	rate: number;
	/** The band's low end, from 0 to 1 */
	low?: number;
	/** The band's high end, from 0 to 1 */
	high?: number;
	tone?: ChartTone;
	/** `md` shows the rate above the scale; `sm` is the bare scale for a table cell. */
	size?: "sm" | "md";
	/** Shows the rate above the scale. Defaults to true at `md`. */
	showValue?: boolean;
	/** Opens the chat about the rate */
	onAsk?: () => void;
	className?: string;
}

const clamp = (ratio: number) => Math.min(1, Math.max(0, ratio));

/** A rate with its low to high band and a tick on a 0 to 100% track (Paper S1, Rate with range). */
export function RateRange({
	label,
	rate,
	low,
	high,
	tone = "focus",
	size = "md",
	showValue = size === "md",
	onAsk,
	className,
}: RateRangeProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const bandLow = clamp(low ?? rate);
	const bandHigh = clamp(high ?? rate);
	const hasBand = low !== undefined && high !== undefined;
	const bandColor = chartOrderedColor(0, 2, product);
	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="rate-range"
			className={cn(chartGroupClass, "flex flex-col gap-3", className)}
		>
			{showValue ? (
				<ChartValue
					onAsk={onAsk}
					className="self-start text-2xl leading-8 font-semibold text-foreground"
				>
					{formatChartPercent(rate)}
				</ChartValue>
			) : (
				<span className="sr-only">{formatChartPercent(rate)}</span>
			)}
			<ChartTooltip
				title="Rate"
				rows={[
					...(hasBand
						? [
								{
									label: "Range",
									value: `${Math.round(bandLow * 100)}–${formatChartPercent(bandHigh)}`,
									color: bandColor,
								},
							]
						: []),
					{ label: "Scale", value: "0–100%" },
				]}
			>
				<div
					data-chart-mark
					tabIndex={0}
					className={cn(
						"relative flex w-full items-center",
						size === "md" ? "h-5" : "h-4",
						chartMarkClass,
						chartMarkFocusClass
					)}
				>
					<div
						className={cn(
							"w-full rounded-xs bg-accent",
							size === "md" ? "h-3" : "h-2"
						)}
					/>
					{hasBand && (
						<div
							className="absolute inset-y-0.5"
							style={{
								left: `${bandLow * 100}%`,
								width: `${(bandHigh - bandLow) * 100}%`,
							}}
						>
							<MotionArrivalMark
								kind="pop"
								live={live}
								className="block size-full rounded-xs"
								style={{ backgroundColor: bandColor }}
							/>
						</div>
					)}
					<div
						className="absolute inset-y-0 w-0.5 -translate-x-1/2"
						style={{ left: `${clamp(rate) * 100}%` }}
					>
						<MotionArrivalMark
							kind="pop"
							live={live}
							className="block size-full"
							style={{ backgroundColor: chartToneColor(tone, product) }}
						/>
					</div>
				</div>
			</ChartTooltip>
		</figure>
	);
}
