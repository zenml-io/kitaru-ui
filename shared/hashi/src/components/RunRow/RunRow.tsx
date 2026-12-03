import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export type RunTone = "attention" | "working" | "failed" | "settled";

const dots: Record<RunTone, string> = {
	attention: "bg-warning",
	working: "bg-primary",
	failed: "bg-destructive",
	settled: "bg-faint-foreground",
};

/** An automation's runs (Paper 05 B4): `RunDay` groups, 12 px apart. */
export function RunList({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			data-slot="run-list"
			className={cn("-mx-2 flex flex-col gap-3", className)}
		>
			{children}
		</div>
	);
}

/** The runs of one day, under "Today", "Yesterday" or "Sunday, Oct 4" */
export function RunDay({
	label,
	children,
}: {
	label: string;
	children: ReactNode;
}) {
	return (
		<section data-slot="run-day" className="flex flex-col">
			<h3 className="pb-1 pl-2 text-label font-medium text-tertiary-foreground">
				{label}
			</h3>
			<ul className="flex flex-col">{children}</ul>
		</section>
	);
}

export interface RunRowProps {
	tone: RunTone;
	/** "06:00" */
	time: string;
	/** What the run's chat found, or its error */
	outcome: ReactNode;
	/** A status pill at the end; the run that needs you goes without, its outcome in medium instead */
	status?: ReactNode;
	/** Opens the run's chat */
	onOpen?: () => void;
	/** A button beside the pill, e.g. Retry now */
	action?: ReactNode;
}

/** One run: a status dot, its time, its outcome. */
export function RunRow({
	tone,
	time,
	outcome,
	status,
	onOpen,
	action,
}: RunRowProps) {
	const body = (
		<>
			<span
				aria-hidden
				className={cn("size-2 shrink-0 rounded-full", dots[tone])}
			/>
			<span className="w-11 shrink-0 text-body text-muted-foreground-text tabular-nums">
				{time}
			</span>
			<span
				className={cn(
					"text-body text-foreground min-w-0 grow basis-0 truncate",
					tone === "attention" && "font-medium"
				)}
			>
				{outcome}
			</span>
		</>
	);
	const inner =
		"flex h-10 min-w-0 grow basis-0 items-center gap-3 rounded-lg px-2 py-2.5";
	return (
		<li data-slot="run-row" className="flex items-center gap-2">
			{onOpen ? (
				<button
					type="button"
					onClick={onOpen}
					className={cn(
						inner,
						"hover:bg-secondary focus-visible:outline-ring cursor-pointer text-left transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:-outline-offset-2"
					)}
				>
					{body}
				</button>
			) : (
				<span className={inner}>{body}</span>
			)}
			{action}
			{status}
		</li>
	);
}
