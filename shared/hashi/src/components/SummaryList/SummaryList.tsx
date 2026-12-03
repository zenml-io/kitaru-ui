import type { ComponentProps, ReactElement, ReactNode } from "react";
import { useRender } from "@base-ui/react/use-render";
import { CheckIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

/** A bordered list of 56 px summary rows (Paper 02 H1): what needs you, how each bot is doing. */
export function SummaryList({ className, ...props }: ComponentProps<"ul">) {
	return (
		<ul
			{...props}
			data-slot="summary-list"
			className={cn(
				"bg-card border-border @container flex flex-col overflow-clip rounded-lg border",
				// One divider per seam: the last row has none above the card's own border
				"[&>li:not(:last-child)]:border-muted [&>li:not(:last-child)]:border-b",
				className
			)}
		/>
	);
}

export interface SummaryRowProps {
	/** The 32 px mark at the start, usually the bot's orb */
	leading: ReactNode;
	title: ReactNode;
	/** The line under the title */
	meta?: ReactNode;
	/** Sets the meta line in mono, for names and sources ("Hulk · Started by you") */
	monoMeta?: boolean;
	/** Status, time or an action at the end. Its slot has a fixed width so rows line up */
	trailing?: ReactNode;
	/** The trailing slot's width: wide fits a pill and a button, narrow a pill or a time */
	trailingWidth?: "wide" | "narrow";
	/** Makes the whole row one button, e.g. opening the bot. Leave unset when the trailing slot holds a button */
	onClick?: () => void;
	/** Draws the row as a link (`<Link href=… />`) instead of a button. */
	render?: ReactElement;
	className?: string;
}

const row = "flex h-14 w-full min-w-0 items-center gap-3 px-4 text-left";

/** One row of a `SummaryList`. */
export function SummaryRow({
	leading,
	title,
	meta,
	monoMeta,
	trailing,
	trailingWidth = "narrow",
	onClick,
	render,
	className,
}: SummaryRowProps) {
	const body = (
		<>
			<span className="flex size-8 shrink-0 items-center justify-center">
				{leading}
			</span>
			<span className="flex min-w-0 grow basis-0 flex-col">
				<span className="truncate text-body font-medium text-foreground">
					{title}
				</span>
				{meta && (
					<span
						className={cn(
							"text-label text-muted-foreground truncate",
							monoMeta && "font-mono"
						)}
					>
						{meta}
					</span>
				)}
			</span>
			{trailing && (
				<span
					data-slot="summary-row-trailing"
					className={cn(
						"flex shrink-0 items-center justify-end gap-2",
						// In a narrow list the wide slot fits its actions, so the title keeps the rest
						trailingWidth === "wide" ? "@md:w-50" : "w-22"
					)}
				>
					{trailing}
				</span>
			)}
		</>
	);
	const pressable = useRender({
		render: render ?? <button type="button" onClick={onClick} />,
		props: {
			className: cn(
				row,
				"hover:bg-secondary focus-visible:outline-ring cursor-pointer transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:-outline-offset-2"
			),
			children: body,
		},
	});
	return (
		<li data-slot="summary-row" className={className}>
			{render || onClick ? pressable : <div className={row}>{body}</div>}
		</li>
	);
}

/** The single row a list shows when it has nothing to list (Paper 02 H3): a check and one line */
export function SummaryEmpty({
	children,
	className,
	...props
}: ComponentProps<"div">) {
	return (
		<div
			{...props}
			data-slot="summary-empty"
			className={cn(
				"bg-card border-border text-body text-muted-foreground flex h-14 items-center gap-3 rounded-lg border px-4",
				className
			)}
		>
			<span className="flex size-8 shrink-0 items-center justify-center">
				<CheckIcon size={16} aria-hidden className="text-success" />
			</span>
			{children}
		</div>
	);
}
