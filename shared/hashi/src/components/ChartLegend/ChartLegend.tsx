import type { ReactNode } from "react";

import { cn } from "../../lib/utils";
import { ChartValue } from "../ChartValue/ChartValue";

export type ChartLegendItem = {
	label: string;
	/** A CSS color, from `lib/chart` */
	color: string;
	value?: ReactNode;
	/** Opens the chat about this item's value */
	onAsk?: () => void;
};

export interface ChartLegendProps {
	items: ChartLegendItem[];
	/** `row` runs under a bar; `column` stacks beside a donut. */
	orientation?: "row" | "column";
	/** `sm` is the quiet legend above a multi-series chart. */
	size?: "sm" | "md";
	className?: string;
}

/**
 * Names a chart's colors, with each one's value when the chart does not
 * label it directly.
 */
export function ChartLegend({
	items,
	orientation = "row",
	size = "md",
	className,
}: ChartLegendProps) {
	return (
		<ul
			data-slot="chart-legend"
			className={cn(
				"flex",
				orientation === "row"
					? "flex-wrap gap-x-5 gap-y-1.5"
					: "flex-col gap-3",
				className
			)}
		>
			{items.map((item) => (
				<li key={item.label} className="flex items-center gap-1.5">
					<span
						aria-hidden
						className="size-2.5 shrink-0 rounded-xs"
						style={{ backgroundColor: item.color }}
					/>
					<span
						className={cn(
							size === "sm"
								? "text-label text-muted-foreground"
								: "text-body font-medium text-foreground"
						)}
					>
						{item.label}
					</span>
					{item.value != null && (
						<ChartValue
							onAsk={item.onAsk}
							className={cn(
								"text-foreground",
								size === "sm" ? "text-label" : "text-body",
								orientation === "column" && "ml-auto pl-4"
							)}
						>
							{item.value}
						</ChartValue>
					)}
				</li>
			))}
		</ul>
	);
}
