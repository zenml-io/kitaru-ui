import type { ReactNode } from "react";

import {
	CHART_OTHER_LABEL,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkColor,
	chartMarkFocusClass,
	formatChartCount,
	formatChartPercent,
	formatChartShare,
	useChartProduct,
	type ChartPalette,
	type ChartTone,
} from "../../lib/chart";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { cn } from "../../lib/utils";
import { ChartLegend } from "../ChartLegend/ChartLegend";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type SplitBarSegment = {
	label: string;
	value: number;
	/** Overrides the palette's color for this segment */
	tone?: ChartTone;
	/** Opens the chat about this segment's number */
	onAsk?: () => void;
};

export type SplitBarRow = {
	/** The row's name, left of its value. Without one the bar stands alone. */
	label?: string;
	/** Right of the label, e.g. a count */
	value?: ReactNode;
	/** Opens the chat about the row's value */
	onAsk?: () => void;
	segments: SplitBarSegment[];
};

export interface SplitBarProps {
	/** Names the chart for screen readers */
	label: string;
	/** One row is a split bar; several labelled rows are a before and after pair. */
	rows: SplitBarRow[];
	palette?: ChartPalette;
	/**
	 * Names each segment with its number under the bar. A pair names every
	 * row's segments, with the first row's number (0 where it has none).
	 */
	legend?: boolean;
	size?: "sm" | "md";
	/** Title of the tooltip on an unlabelled row. Defaults to the segment's label. */
	tooltipTitle?: string;
	className?: string;
}

/**
 * Keeps at most four segments, largest first: ones under 2% of the total fold
 * into "Other", which goes last, and so does everything past the limit. A pair
 * keeps its order and its small segments, so rows compare: a sliver that grows
 * is the point, and the legend never counts it twice.
 */
function prepareSegments(
	segments: SplitBarSegment[],
	otherTone: ChartTone,
	ordered: boolean
) {
	const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0);
	if (total <= 0) return { total, parts: [] as SplitBarSegment[] };
	const positive = segments.filter((s) => s.value > 0);
	const sorted = ordered
		? positive
		: positive.sort((a, b) => b.value - a.value);
	const isSmall = (s: SplitBarSegment) =>
		!ordered && s.value / total < chartLimits.splitBar.minShare;
	const keep = sorted.filter((s) => !isSmall(s));
	const small = sorted.filter(isSmall);
	const max = chartLimits.splitBar.segments;
	if (small.length === 0 && keep.length <= max) return { total, parts: keep };
	const tail = [...keep.slice(max - 1), ...small];
	const parts = [
		...keep.slice(0, max - 1),
		{
			label: CHART_OTHER_LABEL,
			value: tail.reduce((sum, s) => sum + s.value, 0),
			tone: otherTone,
		},
	];
	return { total, parts };
}

/**
 * Parts of one total as a segmented bar with a 2px gap (Paper S3: Split bar,
 * Coverage bar, Before and after split pair).
 */
export function SplitBar({
	label,
	rows,
	palette = "meaning",
	legend = false,
	size = "md",
	tooltipTitle,
	className,
}: SplitBarProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const otherTone: ChartTone = palette === "meaning" ? "neutral" : "context";
	const prepared = rows.map((row) =>
		prepareSegments(row.segments, otherTone, rows.length > 1)
	);
	const pair = rows.length > 1;
	// One row keeps its own segments, an Other among them. A pair puts every
	// row's segments in one order, so a segment keeps its color across the
	// rows and the legend names one that only a later row has.
	const keys: SplitBarSegment[] = pair ? [] : (prepared[0]?.parts ?? []);
	if (pair)
		for (const { parts } of prepared)
			for (const part of parts)
				if (!keys.some((key) => key.label === part.label)) keys.push(part);
	const colorOf = (parts: SplitBarSegment[], index: number) =>
		chartMarkColor({
			palette,
			index: pair
				? Math.max(
						0,
						keys.findIndex((key) => key.label === parts[index].label)
					)
				: index,
			count: keys.length,
			tone: parts[index].tone,
			product,
		});
	// A pair's legend gives the first row's number, read from its segments as
	// given: a small one may have folded into Other. Its ask is from any row.
	const legendItem = (key: SplitBarSegment, index: number) => {
		const color = colorOf(keys, index);
		if (!pair)
			return {
				label: key.label,
				color,
				value: formatChartCount(key.value),
				onAsk: key.onAsk,
			};
		const given = rows[0]?.segments.find(
			(segment) => segment.label === key.label
		);
		const shown = prepared[0]?.parts.find((part) => part.label === key.label);
		return {
			label: key.label,
			color,
			value: formatChartCount(given?.value ?? shown?.value ?? 0),
			onAsk:
				rows
					.flatMap((row) => row.segments)
					.find((segment) => segment.label === key.label && segment.onAsk)
					?.onAsk ?? key.onAsk,
		};
	};
	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="split-bar"
			className={cn(chartGroupClass, "flex flex-col gap-3", className)}
		>
			<div className="flex flex-col gap-5">
				{rows.map((row, rowIndex) => {
					const { total, parts } = prepared[rowIndex];
					return (
						<div key={rowIndex} className="flex flex-col gap-2">
							{(row.label !== undefined || row.value !== undefined) && (
								<div className="flex justify-between text-body text-foreground">
									<span className="font-medium">{row.label}</span>
									<ChartValue onAsk={row.onAsk}>{row.value}</ChartValue>
								</div>
							)}
							<div
								className={cn(
									"flex w-full gap-0.5",
									size === "md" ? "h-4" : "h-2",
									parts.length === 0 && "rounded-xs bg-accent"
								)}
							>
								{parts.map((part, index) => {
									const color = colorOf(parts, index);
									const rows_ =
										row.label !== undefined
											? parts.map((p, i) => ({
													label: p.label,
													value: formatChartCount(p.value),
													color: colorOf(parts, i),
												}))
											: [
													{
														label: part.label,
														value: `${formatChartShare(part.value, total)} · ${formatChartPercent(part.value / total)}`,
														color,
													},
												];
									return (
										<ChartTooltip
											key={part.label}
											title={row.label ?? tooltipTitle ?? part.label}
											rows={rows_}
										>
											<MotionArrivalMark
												kind="draw-x"
												live={live}
												delay={Math.min(index, 12) * 30}
												data-chart-mark
												tabIndex={0}
												className={cn(
													"h-full min-w-0.5 rounded-xs",
													chartMarkClass,
													chartMarkFocusClass
												)}
												style={{
													flexGrow: part.value,
													flexBasis: 0,
													backgroundColor: color,
												}}
											/>
										</ChartTooltip>
									);
								})}
							</div>
							{row.label !== undefined && (
								<span className="sr-only">
									{parts
										.map((p) => `${p.label}: ${formatChartCount(p.value)}`)
										.join(", ")}
								</span>
							)}
						</div>
					);
				})}
			</div>
			{legend && keys.length > 0 && (
				<ChartLegend items={keys.map(legendItem)} />
			)}
		</figure>
	);
}
