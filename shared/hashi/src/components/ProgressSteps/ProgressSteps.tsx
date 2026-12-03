import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export type ProgressStepState = "done" | "current" | "pending";

export interface ProgressStep {
	id: string;
	label: ReactNode;
	state: ProgressStepState;
	/** At the row's end, e.g. "31 of 48" */
	meta?: ReactNode;
}

export interface ProgressStepsProps {
	steps: readonly ProgressStep[];
	/** Names the list for screen readers */
	label: string;
	className?: string;
}

const stateLabels: Record<ProgressStepState, string> = {
	done: "Done",
	current: "In progress",
	pending: "Not started",
};

function StepMark({ state }: { state: ProgressStepState }) {
	return (
		<span
			aria-hidden
			className="flex h-5 w-4 shrink-0 items-center justify-center"
		>
			<svg width={14} height={14} viewBox="0 0 24 24" className="size-3.5">
				{state === "done" ? (
					<path
						d="M20 6L9 17l-5-5"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
						strokeLinejoin="round"
						className="text-success"
					/>
				) : state === "current" ? (
					<circle cx="12" cy="12" r="5" className="fill-primary" />
				) : (
					<circle
						cx="12"
						cy="12"
						r="5"
						fill="none"
						strokeWidth="2"
						className="stroke-faint-foreground"
					/>
				)}
			</svg>
		</span>
	);
}

/** What an agent has done and is doing: a check per finished step, a dot on the current one, a ring on any still to come. */
export function ProgressSteps({ steps, label, className }: ProgressStepsProps) {
	return (
		<ol
			aria-label={label}
			data-slot="progress-steps"
			className={cn("flex flex-col gap-1", className)}
		>
			{steps.map((step) => (
				<li
					key={step.id}
					aria-current={step.state === "current" ? "step" : undefined}
					className="flex items-start gap-2 py-1"
				>
					<StepMark state={step.state} />
					<span
						className={cn(
							"text-body min-w-0 flex-1 basis-0",
							step.state === "pending"
								? "text-muted-foreground"
								: "text-foreground",
							step.state === "current" && "font-medium"
						)}
					>
						<span className="sr-only">{stateLabels[step.state]}: </span>
						{step.label}
					</span>
					{step.meta && (
						<span className="shrink-0 font-mono text-label leading-5 text-muted-foreground tabular-nums">
							{step.meta}
						</span>
					)}
				</li>
			))}
		</ol>
	);
}
