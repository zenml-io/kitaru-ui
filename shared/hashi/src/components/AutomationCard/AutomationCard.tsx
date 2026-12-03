import type { ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@zenml/hashi/lib/utils";
import { Switch } from "@zenml/hashi/primitives/switch";

export type AutomationCardRun = "settled" | "failed" | "working" | "none";

export interface AutomationCardProps {
	name: string;
	/** The schedule and next run, set in mono: "Every day · Next 06:00 UTC" */
	schedule: ReactNode;
	enabled: boolean;
	onEnabledChange: (enabled: boolean) => void;
	/** The switch's accessible name, e.g. "Morning check enabled" */
	switchLabel: string;
	/** How the last run went; sets the dot and the line's color */
	run: AutomationCardRun;
	/** The last run's outcome, or why there is none */
	outcome: ReactNode;
	/** One action at the footer's end: Run now, or Resume while paused */
	action?: ReactNode;
	/** Opens the automation from its name */
	onOpen?: () => void;
	/** Draws the name as a link (`<Link href=… />`) instead of a button. */
	nameRender?: ReactElement;
	className?: string;
}

const dots = {
	settled: "bg-success",
	failed: "bg-destructive",
	working: "bg-primary animate-pulse motion-reduce:animate-none",
	none: "bg-faint-foreground",
} satisfies Record<AutomationCardRun, string>;

const lines = {
	settled: "text-foreground",
	failed: "text-destructive-text",
	working: "text-foreground",
	none: "text-muted-foreground",
} satisfies Record<AutomationCardRun, string>;

/** An automation at a glance (Paper 02 H1): name and switch, schedule, then the last run and one action. */
export function AutomationCard({
	name,
	schedule,
	enabled,
	onEnabledChange,
	switchLabel,
	run,
	outcome,
	action,
	onOpen,
	nameRender,
	className,
}: AutomationCardProps) {
	return (
		<article
			data-slot="automation-card"
			aria-label={name}
			className={cn(
				"border-border flex min-w-0 flex-col rounded-lg border",
				className
			)}
		>
			<div className="flex flex-col gap-1 px-4 pt-4 pb-3">
				<div className="flex items-center gap-3">
					<h3 className="min-w-0 grow basis-0 truncate text-title font-medium text-foreground">
						{onOpen || nameRender ? (
							<CardName name={name} onOpen={onOpen} render={nameRender} />
						) : (
							name
						)}
					</h3>
					<Switch
						checked={enabled}
						onCheckedChange={onEnabledChange}
						aria-label={switchLabel}
					/>
				</div>
				<p className="truncate font-mono text-label text-muted-foreground">
					{schedule}
				</p>
			</div>
			<div className="flex h-12 shrink-0 items-center gap-2 border-t border-muted px-4">
				<span
					aria-hidden
					className={cn("size-2 shrink-0 rounded-full", dots[run])}
				/>
				<p
					data-slot="automation-card-outcome"
					className={cn("text-label min-w-0 grow basis-0 truncate", lines[run])}
				>
					{outcome}
				</p>
				{action}
			</div>
		</article>
	);
}

function CardName({
	name,
	onOpen,
	render,
}: {
	name: string;
	onOpen?: () => void;
	render?: ReactElement;
}) {
	return useRender({
		render: render ?? <button type="button" onClick={onOpen} />,
		props: {
			className:
				"focus-visible:outline-ring max-w-full cursor-pointer truncate rounded-(--control-radius) text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-2",
			children: name,
		},
	});
}
