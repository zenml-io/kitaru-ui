import type { ReactNode } from "react";

import {
	CHART_OTHER_LABEL,
	chartGroupClass,
	chartLimits,
	chartMarkColor,
	chartMarkFocusClass,
	chartMarkClass,
	foldOther,
	formatChartCount,
	formatChartPercent,
	useChartProduct,
	type ChartPalette,
	type ChartTone,
} from "../../lib/chart";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { cn } from "../../lib/utils";
import { ChartLegend } from "../ChartLegend/ChartLegend";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type DonutPart = {
	label: string;
	value: number;
	/** Overrides the palette's color for this part */
	tone?: ChartTone;
	/** Opens the chat about this part's number */
	onAsk?: () => void;
};

export interface DonutChartProps {
	/** Names the chart for screen readers */
	label: string;
	/** Two to four parts; past four the smallest fold into "Other". */
	parts: DonutPart[];
	palette?: ChartPalette;
	/** The center. Defaults to the sum of the parts. */
	total?: ReactNode;
	size?: "sm" | "md";
	className?: string;
}

const RADIUS = 80;
const STROKE = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SLICE_GAP = 2;

/** Two to four parts of a whole as a ring with the total in the center and a legend beside it (Paper S3, Donut). */
export function DonutChart({
	label,
	parts,
	palette = "meaning",
	total,
	size = "md",
	className,
}: DonutChartProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const otherTone: ChartTone = palette === "meaning" ? "neutral" : "context";
	const shown = foldOther(
		parts,
		chartLimits.donut.parts,
		(part) => part.value,
		(rest) => ({
			label: CHART_OTHER_LABEL,
			value: rest.reduce((sum, part) => sum + part.value, 0),
			tone: otherTone,
		})
	);
	const sum = shown.reduce((acc, part) => acc + Math.max(0, part.value), 0);
	const colors = shown.map((part, index) =>
		chartMarkColor({
			palette,
			index,
			count: shown.length,
			tone: part.tone,
			product,
		})
	);
	const slices = shown.map((part, index) => {
		const share = sum > 0 ? Math.max(0, part.value) / sum : 0;
		const before = shown
			.slice(0, index)
			.reduce((acc, p) => acc + Math.max(0, p.value), 0);
		return {
			part,
			index,
			share,
			span: share * CIRCUMFERENCE,
			offset: (sum > 0 ? before / sum : 0) * CIRCUMFERENCE,
		};
	});
	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="donut-chart"
			className={cn(
				chartGroupClass,
				"flex flex-wrap items-center gap-x-12 gap-y-4",
				className
			)}
		>
			<div
				className={cn(
					"relative flex shrink-0 items-center justify-center",
					size === "md" ? "size-50" : "size-32"
				)}
			>
				<span
					className={cn(
						"font-semibold text-foreground tabular-nums",
						size === "md" ? "text-2xl leading-8" : "text-title"
					)}
				>
					{total ?? formatChartCount(sum)}
				</span>
				<svg
					viewBox="0 0 200 200"
					className="absolute inset-0 size-full"
					aria-hidden={sum <= 0 ? true : undefined}
				>
					<g transform="rotate(-90 100 100)">
						{sum <= 0 && (
							<circle
								cx="100"
								cy="100"
								r={RADIUS}
								fill="none"
								strokeWidth={STROKE}
								className="stroke-accent"
							/>
						)}
						{slices.map(({ part, index, share, span, offset: start }) => {
							if (share <= 0) return null;
							const gap = shown.length > 1 ? SLICE_GAP : 0;
							return (
								<ChartTooltip
									key={part.label}
									title={part.label}
									rows={[
										{
											label: "Share",
											value: formatChartPercent(share),
											color: colors[index],
										},
									]}
									side="right"
								>
									<MotionArrivalMark
										render={
											<circle
												cx="100"
												cy="100"
												r={RADIUS}
												fill="none"
												stroke={colors[index]}
												strokeWidth={STROKE}
												strokeDasharray={`${Math.max(0, span - gap)} ${CIRCUMFERENCE}`}
												strokeDashoffset={-start}
											/>
										}
										kind="fade"
										live={live}
										delay={Math.min(index, 12) * 30}
										data-chart-mark
										tabIndex={0}
										className={cn(chartMarkClass, chartMarkFocusClass)}
									/>
								</ChartTooltip>
							);
						})}
					</g>
				</svg>
			</div>
			<ChartLegend
				orientation="column"
				items={shown.map((part, index) => ({
					label: part.label,
					color: colors[index],
					value: formatChartCount(part.value),
					onAsk: part.onAsk,
				}))}
			/>
		</figure>
	);
}
