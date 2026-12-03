import type { ReactNode } from "react";
import { CircleCheckIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export type StepsSidebarState = "done" | "current" | "pending";

export interface StepsSidebarSubstep {
	id: string;
	label: string;
	state: StepsSidebarState;
	onSelect?: () => void;
}

export interface StepsSidebarStep extends StepsSidebarSubstep {
	/** What was picked on a finished step, shown at the row's end. */
	value?: string;
	/** A step with substeps shows them indented while it is current; it keeps a plain number, not the filled one. */
	substeps?: readonly StepsSidebarSubstep[];
}

export interface StepsSidebarProps {
	/** A 16 to 18px icon in the header tile. */
	icon: ReactNode;
	title: string;
	steps: readonly StepsSidebarStep[];
	/** Names the list for screen readers. */
	label: string;
	className?: string;
}

const rowClass =
	"text-body flex h-8 w-full shrink-0 items-center gap-2 rounded-sm px-2 text-left transition-colors duration-150 focus-visible:outline-primary focus-visible:outline-2 focus-visible:outline-offset-2";

function Mark({ state, number }: { state: StepsSidebarState; number: number }) {
	if (state === "done")
		return (
			<CircleCheckIcon
				aria-hidden
				className="size-4 shrink-0 text-primary-text"
			/>
		);
	return (
		<span
			aria-hidden
			className={cn(
				"text-micro flex size-4 shrink-0 items-center justify-center rounded-full leading-[14px] tabular-nums",
				state === "current"
					? "bg-primary text-card font-semibold"
					: "border-input text-tertiary-foreground border"
			)}
		>
			{number}
		</span>
	);
}

function SubMark({ state }: { state: StepsSidebarState }) {
	if (state === "done")
		return (
			<CircleCheckIcon
				aria-hidden
				className="size-4 shrink-0 text-primary-text"
			/>
		);
	return (
		<span
			aria-hidden
			className="flex size-4 shrink-0 items-center justify-center"
		>
			<span
				className={cn(
					"size-1.5 rounded-full",
					state === "current" ? "bg-primary" : "bg-input"
				)}
			/>
		</span>
	);
}

function Row({
	state,
	onSelect,
	className,
	children,
}: {
	state: StepsSidebarState;
	onSelect?: () => void;
	className?: string;
	children: ReactNode;
}) {
	const classes = cn(rowClass, className);
	const current = state === "current" ? ("step" as const) : undefined;
	return onSelect ? (
		<button
			type="button"
			onClick={onSelect}
			aria-current={current}
			className={cn(classes, "hover:bg-accent")}
		>
			{children}
		</button>
	) : (
		<div aria-current={current} className={classes}>
			{children}
		</div>
	);
}

/** The steps of a full-screen flow: a header tile with the flow's name, then a numbered list with a check on each finished step. */
export function StepsSidebar({
	icon,
	title,
	steps,
	label,
	className,
}: StepsSidebarProps) {
	return (
		<nav
			aria-label={label}
			data-slot="steps-sidebar"
			className={cn(
				"bg-secondary border-border flex w-58 shrink-0 flex-col gap-0.5 border-r px-3 py-4",
				className
			)}
		>
			<div className="mb-2 flex items-center gap-2.5 border-b border-muted pb-4">
				<span
					aria-hidden
					data-slot="steps-sidebar-icon"
					className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card [&_svg]:size-[18px]"
				>
					{icon}
				</span>
				<span className="text-title font-medium tracking-tight text-foreground">
					{title}
				</span>
			</div>
			<ol className="flex flex-col gap-0.5">
				{steps.map((step, index) => {
					const grouped = step.state === "current" && step.substeps;
					return (
						<li key={step.id} className="flex flex-col gap-0.5">
							<Row
								state={step.state}
								onSelect={step.onSelect}
								className={cn(
									step.state === "current" &&
										!grouped &&
										"bg-primary-muted text-primary-text font-medium",
									step.state === "done" && "text-keycap",
									step.state === "pending" && "text-tertiary-foreground",
									grouped && "text-foreground font-medium"
								)}
							>
								<Mark state={step.state} number={index + 1} />
								<span className="min-w-0 grow truncate">{step.label}</span>
								{step.state === "done" && step.value && (
									<span className="max-w-[60%] shrink-0 truncate text-label font-normal text-muted-foreground">
										{step.value}
									</span>
								)}
							</Row>
							{step.state === "current" && step.substeps && (
								<ol className="flex flex-col gap-0.5">
									{step.substeps.map((sub) => (
										<li key={sub.id}>
											<Row
												state={sub.state}
												onSelect={sub.onSelect}
												className={cn(
													"pl-6",
													sub.state === "current" &&
														"bg-primary-muted text-primary-text font-medium",
													sub.state === "done" && "text-keycap",
													sub.state === "pending" && "text-tertiary-foreground"
												)}
											>
												<SubMark state={sub.state} />
												<span className="min-w-0 grow truncate">
													{sub.label}
												</span>
											</Row>
										</li>
									))}
								</ol>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
