import { CircleDashed, type LucideIcon } from "lucide-react";

import { ChartLabel } from "../ChartLabel/ChartLabel";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { cn } from "../../lib/utils";
import { StatusMark } from "../StatusMark/StatusMark";
import { Badge } from "../../primitives/badge/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type StepCompareStep = {
	label?: string;
	/** `missing` draws the dashed empty slot and tints the row */
	status?: "present" | "missing" | "highlight-good" | "highlight-bad";
	/** The dark hover hint on the chip, e.g. "step 6" */
	hint?: string;
	/** Overrides `stepIcon` for this step */
	icon?: LucideIcon;
};

export type StepCompareSide = {
	/** Shown in mono */
	title: string;
	verdict?: { label: string; tone: "good" | "bad" | "neutral" };
	steps: StepCompareStep[];
};

export interface StepCompareProps {
	/** Names the chart for screen readers */
	label: string;
	left: StepCompareSide;
	right: StepCompareSide;
	/** What a side is, e.g. a session; shown before each title */
	sideIcon?: LucideIcon;
	/** What a step is, e.g. a tool call; shown in each chip */
	stepIcon?: LucideIcon;
	className?: string;
}

const VERDICT = {
	good: { variant: "success", status: "completed" },
	bad: { variant: "destructive", status: "failed" },
	neutral: { variant: "neutral", status: "skipped" },
} as const;

const CHIP_TONE: Record<string, string> = {
	present: "bg-muted text-foreground",
	"highlight-good": "bg-primary-muted text-success-text",
	"highlight-bad": "bg-destructive-muted text-destructive-text",
};

/** Two step sequences side by side, aligned by position; a missing step shows an empty slot. */
export function StepCompare({
	label,
	left,
	right,
	sideIcon: SideIcon,
	stepIcon,
	className,
}: StepCompareProps) {
	const { ref, live } = useChartArrival<HTMLTableElement>();
	const rowCount = Math.max(left.steps.length, right.steps.length);
	return (
		<figure
			aria-label={label}
			data-slot="step-compare"
			className={cn("m-0", className)}
		>
			<table
				ref={ref}
				className="w-full table-fixed border-separate border-spacing-0"
			>
				<thead>
					<tr>
						{[left, right].map((side) => (
							<th
								key={side.title}
								scope="col"
								className="h-9 border-b border-divider px-2 text-left font-normal"
							>
								<span className="flex items-center gap-2">
									{SideIcon && (
										<SideIcon
											aria-hidden
											className="size-3.5 shrink-0 text-muted-foreground"
										/>
									)}
									<ChartLabel className="font-mono text-body font-medium tracking-tight text-foreground">
										{side.title}
									</ChartLabel>
									{side.verdict && (
										<Badge
											variant={VERDICT[side.verdict.tone].variant}
											emphasis="light"
											radius="sm"
											size="xs"
										>
											<StatusMark
												status={VERDICT[side.verdict.tone].status}
												size={12}
												className="text-current"
											/>
											{side.verdict.label}
										</Badge>
									)}
								</span>
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{Array.from({ length: rowCount }, (_, index) => {
						const cells = [left.steps[index], right.steps[index]];
						const banded = cells.some((step) => step?.status === "missing");
						return (
							<tr key={index}>
								{cells.map((step, side) => {
									const missing = !step || step.status === "missing";
									const StepIcon = step?.icon ?? stepIcon;
									const status = step?.status ?? "present";
									const chip = missing ? (
										<span className="flex h-7 w-full max-w-45 items-center rounded-md border border-dashed border-border px-2">
											<CircleDashed
												aria-hidden
												className="size-3.5 text-muted-foreground"
											/>
											<span className="sr-only">missing</span>
										</span>
									) : (
										<span
											tabIndex={step.hint ? 0 : undefined}
											className={cn(
												"inline-flex h-7 max-w-full items-center gap-1.5 rounded-md px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
												banded && status === "present"
													? "bg-card text-foreground"
													: CHIP_TONE[status]
											)}
										>
											{StepIcon && (
												<StepIcon
													aria-hidden
													className={cn(
														"size-3.5 shrink-0",
														status === "present" && "text-muted-foreground"
													)}
												/>
											)}
											<span className="truncate font-mono text-body font-medium tracking-tight">
												{step.label}
											</span>
										</span>
									);
									return (
										<td
											key={side}
											className={cn(
												"h-10 px-2",
												banded &&
													"bg-muted first:rounded-l-md last:rounded-r-md"
											)}
										>
											<MotionArrivalMark
												kind="fade"
												live={live}
												delay={Math.min(index, 12) * 30}
												className="flex min-w-0"
											>
												{step?.hint ? (
													<Tooltip>
														<TooltipTrigger render={chip} />
														<TooltipContent
															side="bottom"
															align="start"
															sideOffset={4}
														>
															{step.hint}
														</TooltipContent>
													</Tooltip>
												) : (
													chip
												)}
											</MotionArrivalMark>
										</td>
									);
								})}
							</tr>
						);
					})}
				</tbody>
			</table>
		</figure>
	);
}
