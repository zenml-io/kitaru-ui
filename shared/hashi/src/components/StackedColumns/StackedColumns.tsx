"use client";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	CHART_OTHER_LABEL,
	chartGroupClass,
	chartLimits,
	chartMarkClass,
	chartMarkColor,
	chartMarkFocusClass,
	formatChartCount,
	useChartProduct,
	type ChartPalette,
	type ChartTone,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { ChartLegend } from "../ChartLegend/ChartLegend";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import {
	chartArrivalDelay,
	MotionArrivalMark,
} from "../MotionArrival/MotionArrival";

export type StackedColumnsSeries = { label: string; tone?: ChartTone };

export type StackedColumn = {
	label: string;
	/** One per series, in the series' order */
	values: number[];
	/** Opens the chat about this column's total */
	onAsk?: () => void;
};

export interface StackedColumnsProps {
	label: string;
	/** Bottom to top. Past 3 (`chartLimits.stackedColumns`) the rest fold into "Other". */
	series: StackedColumnsSeries[];
	/** At most 12 (`chartLimits.columns`): with more, switch to a line. */
	columns: StackedColumn[];
	/** Colors series that have no `tone`. Defaults to `meaning`. */
	palette?: ChartPalette;
	className?: string;
}

/** Totals over time, split into up to 3 parts. */
export function StackedColumns({
	label,
	series: allSeries,
	columns: allColumns,
	palette = "meaning",
	className,
}: StackedColumnsProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const limit = chartLimits.stackedColumns.segments;
	const folds = allSeries.length > limit;
	const series: StackedColumnsSeries[] = folds
		? [
				...allSeries.slice(0, limit - 1),
				{ label: CHART_OTHER_LABEL, tone: "context" },
			]
		: allSeries;
	const columns = allColumns
		.slice(0, chartLimits.columns.columns)
		.map((column) => ({
			...column,
			values: folds
				? [
						...column.values.slice(0, limit - 1),
						column.values
							.slice(limit - 1)
							.reduce((sum, value) => sum + value, 0),
					]
				: column.values,
		}));
	const colors = series.map((item, index) =>
		chartMarkColor({
			palette,
			index,
			count: series.length,
			tone: item.tone,
			product,
		})
	);
	const totals = columns.map((column) =>
		column.values.reduce((sum, value) => sum + value, 0)
	);
	const max = Math.max(0, ...totals);

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="stacked-columns"
			className={cn(chartGroupClass, "flex flex-col gap-4", className)}
		>
			<ChartLegend
				size="sm"
				items={series.map((item, index) => ({
					label: item.label,
					color: colors[index],
				}))}
			/>
			<div className="flex items-end gap-4.5">
				{columns.map((column, index) => {
					const total = totals[index];
					return (
						<ChartTooltip
							key={column.label}
							title={column.label}
							rows={series.map((item, seriesIndex) => ({
								label: item.label,
								value: formatChartCount(column.values[seriesIndex] ?? 0),
								color: colors[seriesIndex],
							}))}
						>
							<div
								tabIndex={0}
								data-chart-mark=""
								className={cn(
									"flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xs",
									chartMarkClass,
									chartMarkFocusClass
								)}
							>
								<ChartValue
									onAsk={column.onAsk}
									className="text-body text-foreground"
								>
									{formatChartCount(total)}
								</ChartValue>
								<div className="flex h-42.5 w-full items-end">
									<MotionArrivalMark
										kind="grow"
										live={live}
										delay={chartArrivalDelay(
											"versionBars",
											Math.min(index, 12)
										)}
										className="flex w-full flex-col-reverse gap-0.5"
										style={{ height: `${max > 0 ? (total / max) * 100 : 0}%` }}
									>
										{column.values.map((value, seriesIndex) =>
											value > 0 ? (
												<span
													key={series[seriesIndex].label}
													className="min-h-0.5 rounded-xs"
													style={{
														flex: `${value} 1 0`,
														backgroundColor: colors[seriesIndex],
													}}
												/>
											) : null
										)}
									</MotionArrivalMark>
								</div>
								<span className="font-mono text-label font-medium tracking-tight text-muted-foreground-text">
									{column.label}
								</span>
							</div>
						</ChartTooltip>
					);
				})}
			</div>
		</figure>
	);
}
