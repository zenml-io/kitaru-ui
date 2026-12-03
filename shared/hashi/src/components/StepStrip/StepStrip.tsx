import { ChartLabel } from "../ChartLabel/ChartLabel";
import { useChartArrival } from "../../hooks/use-chart-arrival";
import { chartFailureColor, chartGroupClass } from "../../lib/chart";
import { cn } from "../../lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";
import { ChartValue } from "../ChartValue/ChartValue";
import { MotionArrivalMark } from "../MotionArrival/MotionArrival";

export type StepStripSeverity = "high" | "medium" | "low";

export type StepStripRow = {
	label: string;
	count?: number;
	/** 1-based */
	lastGoodStep?: number;
	/** 1-based */
	firstWrongStep?: number;
	/** The failure color of the first wrong step: high is the darkest red. */
	severity?: StepStripSeverity;
	/** Opens the chat about the count */
	onAsk?: () => void;
};

export interface StepStripProps {
	/** Names the chart for screen readers */
	label: string;
	totalSteps: number;
	rows: StepStripRow[];
	/** False gives a bare strip per row, for a panel in small multiples. */
	showLabels?: boolean;
	className?: string;
}

const MAX_CELLS = 24;
const SEVERITY_RANK: Record<StepStripSeverity, number> = {
	high: 0,
	medium: 1,
	low: 2,
};

/** The 1-based steps a row draws: all of them, or 24 centered on its marked steps. */
function visibleSteps(total: number, row: StepStripRow): number[] {
	const count = Math.min(total, MAX_CELLS);
	const marks = [row.lastGoodStep, row.firstWrongStep].filter(
		(step): step is number => step !== undefined
	);
	const middle = marks.length
		? Math.round((Math.min(...marks) + Math.max(...marks)) / 2)
		: 1;
	const start = Math.max(
		1,
		Math.min(middle - MAX_CELLS / 2 + 1, total - count + 1)
	);
	return Array.from({ length: count }, (_, i) => start + i);
}

/**
 * One strip of equal step cells per row: the last good step in green, the
 * first wrong step in a failure red, the rest in the track color. Past 24
 * steps a row draws 24 cells windowed around its marked steps, so cells stay
 * readable.
 */
export function StepStrip({
	label,
	totalSteps,
	rows,
	showLabels = true,
	className,
}: StepStripProps) {
	const { ref, live } = useChartArrival<HTMLElement>();
	return (
		<figure
			ref={ref}
			aria-label={label}
			data-slot="step-strip"
			className={cn(chartGroupClass, "m-0 flex flex-col gap-5", className)}
		>
			{rows.map((row) => (
				<div key={row.label} className="flex flex-col gap-2">
					<div
						className={cn(
							"flex items-center justify-between gap-4 text-body",
							!showLabels && "sr-only"
						)}
					>
						<ChartLabel className="font-medium text-foreground">
							{row.label}
						</ChartLabel>
						{row.count !== undefined && (
							<ChartValue onAsk={row.onAsk}>{row.count}</ChartValue>
						)}
					</div>
					<div className={cn("flex", showLabels ? "gap-1" : "gap-0.75")}>
						{visibleSteps(totalSteps, row).map((step, index) => {
							const wrong = step === row.firstWrongStep;
							const cell = (
								<MotionArrivalMark
									key={step}
									kind="fade"
									live={live}
									delay={Math.min(index, 12) * 30}
									className={cn(
										"block h-6 min-w-0 flex-1 rounded-xs",
										step === row.lastGoodStep
											? "bg-chart-good"
											: !wrong && "bg-accent"
									)}
									style={
										wrong
											? {
													backgroundColor: chartFailureColor(
														SEVERITY_RANK[row.severity ?? "high"]
													),
												}
											: undefined
									}
								>
									{wrong && (
										<Tooltip>
											<TooltipTrigger
												render={
													<span
														tabIndex={0}
														data-chart-mark
														className="block size-full rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card"
													/>
												}
											>
												<span className="sr-only">
													{row.label}: step {step} first wrong
												</span>
											</TooltipTrigger>
											<TooltipContent side="top" sideOffset={4}>
												step {step} · first wrong
											</TooltipContent>
										</Tooltip>
									)}
								</MotionArrivalMark>
							);
							return cell;
						})}
					</div>
				</div>
			))}
		</figure>
	);
}
