import type { LucideIcon } from "lucide-react";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import {
	chartGroupClass,
	chartMarkClass,
	chartMarkFocusClass,
	formatChartCount,
} from "../../lib/chart";
import { cn } from "../../lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type CountChip = {
	label: string;
	value: number;
	icon: LucideIcon;
	/** Opens the chat about this count */
	onAsk?: () => void;
};

export interface CountChipsProps {
	/** Names the chart for screen readers */
	label: string;
	items: CountChip[];
	className?: string;
}

/** Counts as icon chips; hovering one names it, e.g. "33 skipped" (Paper S1, Counts with icons). */
export function CountChips({ label, items, className }: CountChipsProps) {
	const { ref, live } = useChartArrival<HTMLElement>();
	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="count-chips"
			className={cn(chartGroupClass, className)}
		>
			<ul className="flex flex-wrap gap-2">
				{items.map((item, index) => {
					const Icon = item.icon;
					return (
						<li key={item.label}>
							<Tooltip>
								<TooltipTrigger
									render={
										<MotionArrivalMark
											kind="fade"
											live={live}
											delay={Math.min(index, 12) * 30}
											data-chart-mark
											tabIndex={0}
											className={cn(
												"flex h-7 items-center gap-1.5 rounded-md border border-border px-2.5",
												chartMarkClass,
												chartMarkFocusClass
											)}
										/>
									}
								>
									<Icon
										aria-hidden
										className="size-4 shrink-0 text-muted-foreground"
									/>
									<span className="sr-only">{item.label}: </span>
									<ChartValue
										onAsk={item.onAsk}
										className="text-body text-foreground"
									>
										{formatChartCount(item.value)}
									</ChartValue>
								</TooltipTrigger>
								<TooltipContent side="bottom">
									{formatChartCount(item.value)} {item.label}
								</TooltipContent>
							</Tooltip>
						</li>
					);
				})}
			</ul>
		</figure>
	);
}
