import { useId, type ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";

export interface ResourceListProps {
	title: string;
	/** `ResourceRow` elements */
	children: ReactNode;
	/** Shown in place of the rows when there are none */
	empty?: ReactNode;
	className?: string;
}

/** A bot or automation page section (Paper 05 B1): a caps label over 48 px rows. */
export function ResourceList({
	title,
	children,
	empty,
	className,
}: ResourceListProps) {
	const titleId = useId();
	return (
		<section
			aria-labelledby={titleId}
			data-slot="resource-list"
			className={cn("flex flex-col gap-2.5", className)}
		>
			<h2 id={titleId} className="text-eyebrow text-muted-foreground-text">
				{title}
			</h2>
			{empty ?? <ul className="flex flex-col gap-1">{children}</ul>}
		</section>
	);
}

export interface ResourceRowProps {
	/** A 16 px icon, an orb, or `ResourceRowOrder` */
	leading?: ReactNode;
	name: ReactNode;
	/** After the name: a repository, a command, a schedule */
	detail?: ReactNode;
	/** The detail is code-like: a URL, a command */
	mono?: boolean;
	/** At the row's end: a ref, the next run, a status pill */
	trailing?: ReactNode;
	/** The name is the row's text, in the regular weight, as for a chat title */
	plain?: boolean;
	onClick?: () => void;
	className?: string;
}

/** One skill, tool, secret, environment, automation or chat on a bot or automation page. */
export function ResourceRow({
	leading,
	name,
	detail,
	mono,
	trailing,
	plain,
	onClick,
	className,
}: ResourceRowProps) {
	const body = (
		<>
			{leading && (
				<span className="flex size-6 shrink-0 items-center justify-center text-muted-foreground-text">
					{leading}
				</span>
			)}
			<span
				className={cn(
					"text-body text-foreground truncate",
					plain ? "min-w-0 grow" : "shrink-0 font-medium"
				)}
			>
				{name}
			</span>
			{detail && (
				<span
					className={cn(
						"min-w-0 grow truncate",
						mono
							? "text-label text-muted-foreground font-mono"
							: "text-body text-muted-foreground-text"
					)}
				>
					{detail}
				</span>
			)}
			{!detail && !plain && <span className="grow" />}
			{trailing && (
				<span className="flex shrink-0 items-center">{trailing}</span>
			)}
		</>
	);
	const row = "flex h-12 min-w-0 items-center gap-3";
	return (
		<li data-slot="resource-row" className={cn(!onClick && row, className)}>
			{onClick ? (
				<button
					type="button"
					onClick={onClick}
					className={cn(
						row,
						"hover:bg-secondary focus-visible:outline-ring -mx-2 w-[calc(100%+1rem)] cursor-pointer rounded-lg px-2 text-left transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:-outline-offset-2"
					)}
				>
					{body}
				</button>
			) : (
				body
			)}
		</li>
	);
}

/** A secret's place in the merge order, in the icon slot */
export function ResourceRowOrder({ value }: { value: number }) {
	return (
		<span className="font-mono text-label text-faint-foreground tabular-nums">
			{value}
		</span>
	);
}

/** Mono meta at a row's end: a git ref, the next run */
export function ResourceRowMeta({
	children,
	strong,
}: {
	children: ReactNode;
	/** The muted text color instead of the lighter muted foreground, as for a git ref */
	strong?: boolean;
}) {
	return (
		<span
			className={cn(
				"text-label font-mono whitespace-nowrap",
				strong ? "text-muted-foreground-text" : "text-muted-foreground"
			)}
		>
			{children}
		</span>
	);
}
