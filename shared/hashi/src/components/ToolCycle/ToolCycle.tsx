import type { ReactNode } from "react";
import { ArrowRight, Repeat } from "lucide-react";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import { chartToneColor, useChartProduct } from "../../lib/chart";
import { cn } from "../../lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type ToolCycleStep = {
	name: string;
	/** `error` takes the destructive tint */
	status?: "ok" | "error";
};

export interface ToolCycleProps {
	/** Names the chart for screen readers */
	label: string;
	steps: ToolCycleStep[];
	repeatCount: number;
	/** The dark hover hint on the repeat count */
	hint?: ReactNode;
	/** The quieter second phrase of the hint */
	hintNote?: ReactNode;
	/** Opens the chat about the repeat count */
	onAsk?: () => void;
	className?: string;
}

/** The tool steps of a loop, joined by arrows, and how many times the loop repeated. */
export function ToolCycle({
	label,
	steps,
	repeatCount,
	hint,
	hintNote,
	onAsk,
	className,
}: ToolCycleProps) {
	const product = useChartProduct();
	const { ref, live } = useChartArrival<HTMLDivElement>();
	const repeat = (
		<span
			tabIndex={hint ? 0 : undefined}
			className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
		>
			<Repeat
				aria-hidden
				className="size-4 shrink-0"
				style={{ color: chartToneColor("focus", product) }}
			/>
			<span className="ml-1 text-h24 text-foreground">
				<ChartValue onAsk={onAsk} askLabel={`Ask about ${repeatCount} repeats`}>
					{repeatCount}×
				</ChartValue>
			</span>
		</span>
	);
	return (
		<figure
			aria-label={label}
			data-slot="tool-cycle"
			className={cn("m-0", className)}
		>
			<div ref={ref} className="flex h-10 flex-wrap items-center gap-3">
				{steps.map((step, index) => (
					<span key={`${step.name}-${index}`} className="contents">
						{index > 0 && (
							<ArrowRight
								aria-hidden
								className="size-4 shrink-0 text-muted-foreground"
							/>
						)}
						<MotionArrivalMark
							kind="fade"
							live={live}
							delay={Math.min(index, 12) * 30}
							className={cn(
								"flex h-8 items-center rounded-md px-2.5 font-mono font-medium tracking-tight text-body",
								step.status === "error"
									? "bg-destructive-muted text-destructive-text"
									: "bg-muted text-foreground"
							)}
						>
							{step.name}
							{step.status === "error" && (
								<span className="sr-only"> (error)</span>
							)}
						</MotionArrivalMark>
					</span>
				))}
				{hint ? (
					<Tooltip>
						<TooltipTrigger render={repeat} />
						<TooltipContent
							side="bottom"
							align="start"
							sideOffset={4}
							note={hintNote}
						>
							{hint}
						</TooltipContent>
					</Tooltip>
				) : (
					repeat
				)}
			</div>
		</figure>
	);
}
