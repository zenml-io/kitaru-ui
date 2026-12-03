import type { ReactNode } from "react";

import { useChartArrival } from "../../hooks/use-chart-arrival";
import { cn } from "../../lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type StepStoryStep = {
	number: number;
	/** The step, e.g. agent-written prose a host may render as inline Markdown */
	text: ReactNode;
	/** `bad` marks the wrong step: tinted row, red number */
	tone?: "bad" | "good";
	/** The dark hover hint on the row, e.g. "step 7 · first wrong" */
	hint?: ReactNode;
};

export interface StepStoryProps {
	/** Names the chart for screen readers */
	label: string;
	steps: StepStoryStep[];
	className?: string;
}

/** What happened, one numbered step per row; the wrong step is tinted and carries the hint. */
export function StepStory({ label, steps, className }: StepStoryProps) {
	const { ref, live } = useChartArrival<HTMLOListElement>();
	return (
		<figure
			aria-label={label}
			data-slot="step-story"
			className={cn("m-0", className)}
		>
			<ol ref={ref} className="m-0 flex list-none flex-col gap-1 p-0">
				{steps.map((step, index) => {
					const row = (
						<span
							tabIndex={step.hint ? 0 : undefined}
							className={cn(
								"flex h-10 items-center gap-3 rounded-md px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
								step.tone === "bad" && "bg-destructive-muted"
							)}
						>
							<span
								aria-hidden
								className={cn(
									"flex size-5 shrink-0 items-center justify-center rounded-md font-mono text-label tabular-nums",
									step.tone === "bad"
										? "bg-destructive text-card"
										: "bg-muted text-muted-foreground-text"
								)}
							>
								{step.number}
							</span>
							<span className="min-w-0 text-body text-foreground">
								<span className="sr-only">Step {step.number}: </span>
								{step.text}
							</span>
						</span>
					);
					return (
						<MotionArrivalMark
							key={step.number}
							kind="fade"
							live={live}
							delay={Math.min(index, 12) * 30}
							render={<li />}
							className="block"
						>
							{step.hint ? (
								<Tooltip>
									<TooltipTrigger render={row} />
									<TooltipContent side="top" align="start" sideOffset={4}>
										{step.hint}
									</TooltipContent>
								</Tooltip>
							) : (
								row
							)}
						</MotionArrivalMark>
					);
				})}
			</ol>
		</figure>
	);
}
