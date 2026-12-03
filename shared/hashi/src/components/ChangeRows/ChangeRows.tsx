"use client";

import type { ReactNode } from "react";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	chartExtent,
	chartGroupClass,
	chartMarkClass,
	chartMarkFocusClass,
	chartToneColor,
	formatChartCount,
	useChartProduct,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import { Badge } from "../../primitives/badge/badge";
import { ChartTooltip } from "../ChartTooltip/ChartTooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import {
	chartArrivalDelay,
	MotionArrivalMark,
} from "../MotionArrival/MotionArrival";

export type ChangeStatusTone = "new" | "recurring" | "resolved" | "neutral";

export type ChangeRow = {
	label: string;
	status?: { label: string; tone: ChangeStatusTone };
	before: number;
	after: number;
	/** Shown in place of the `after` value, e.g. "14%" */
	display?: ReactNode;
	/** Opens the chat about this row's value */
	onAsk?: () => void;
};

export interface ChangeRowsProps {
	label: string;
	/** The earlier period's name, e.g. "Oct 12" */
	before: string;
	/** The later period's name */
	after: string;
	rows: ChangeRow[];
	/** The value a full bar stands for. Defaults to the largest in the rows. */
	max?: number;
	className?: string;
}

/** Each row's status, then its value before (stone) and after (focus). */
export function ChangeRows({
	label,
	before,
	after,
	rows,
	max,
	className,
}: ChangeRowsProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLElement>();
	const full =
		max ?? Math.max(0, ...rows.flatMap((row) => [row.before, row.after]));
	const focus = chartToneColor("focus", product);
	const context = chartToneColor("context", product);

	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="change-rows"
			className={cn(chartGroupClass, "flex flex-col", className)}
		>
			{rows.map((row, index) => (
				<ChartTooltip
					key={row.label}
					title={row.label}
					rows={[
						{
							label: before,
							value: formatChartCount(row.before),
							color: context,
						},
						{ label: after, value: formatChartCount(row.after), color: focus },
					]}
				>
					<div
						tabIndex={0}
						data-chart-mark=""
						className={cn(
							"flex h-12 items-center border-b border-accent last:border-b-0",
							chartMarkClass,
							chartMarkFocusClass
						)}
					>
						<div className="flex w-20 shrink-0">
							{row.status && (
								<StatusBadge tone={row.status.tone} product={product}>
									{row.status.label}
								</StatusBadge>
							)}
						</div>
						<span className="min-w-24 flex-1 truncate text-body font-medium text-foreground">
							{row.label}
						</span>
						<div className="mx-3 flex w-44 min-w-10 gap-2">
							{[
								{ value: row.before, color: context },
								{ value: row.after, color: focus },
							].map((bar, barIndex) => (
								<span
									key={barIndex}
									className="flex h-2 min-w-0 flex-1 rounded-xs bg-accent"
								>
									<MotionArrivalMark
										kind="draw-x"
										live={live}
										delay={chartArrivalDelay(
											"spendChange",
											Math.min(index, 12)
										)}
										className="h-2 min-w-0.5 rounded-xs"
										style={{
											width: `${chartExtent(bar.value, full)}%`,
											backgroundColor: bar.color,
										}}
									/>
								</span>
							))}
						</div>
						<ChartValue
							onAsk={row.onAsk}
							className="w-10 text-right text-body text-foreground"
						>
							{row.display ?? formatChartCount(row.after)}
						</ChartValue>
					</div>
				</ChartTooltip>
			))}
		</figure>
	);
}

function StatusBadge({
	tone,
	product,
	children,
}: {
	tone: ChangeStatusTone;
	product: "kitaru" | "zenml";
	children: ReactNode;
}) {
	return (
		<Badge
			variant={tone === "resolved" ? "success" : "neutral"}
			emphasis="light"
			radius="sm"
			size="xs"
			className={cn(
				"font-medium",
				tone === "new" &&
					(product === "kitaru"
						? "bg-chart-seq-kitaru-1 text-chart-focus-kitaru-text"
						: "bg-chart-seq-zenml-1 text-chart-focus-zenml-text")
			)}
		>
			{children}
		</Badge>
	);
}
