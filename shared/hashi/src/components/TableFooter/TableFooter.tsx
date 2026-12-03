import type { ReactElement, ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

type ControlElement = ReactElement<Record<string, unknown>>;

/** The footer's pager buttons, as `renderControl` names them. */
export type TableFooterControl = "previous" | "next";

export interface TableFooterProps {
	/** The footer's start: "Updated 12s ago", or a list's legend */
	updated: ReactNode;
	/** "1–8 of 8". Left out for cursor pages, which know no total and only step back and forward. */
	range?: string;
	onPrevious?: () => void;
	onNext?: () => void;
	labels?: { previous?: string; next?: string };
	/** Wraps each pager button, so a caller can put its own tooltip around it.
	 * The button then comes bare, without the label tooltip it shows by default. */
	renderControl?: (
		control: TableFooterControl,
		element: ControlElement
	) => ReactNode;
}

const pager =
	"size-7 rounded-sm border-border bg-transparent text-keycap hover:bg-accent hover:text-foreground disabled:text-faint-foreground disabled:opacity-100 transition-none active:scale-100 dark:bg-transparent";

export function TableFooter({
	updated,
	range,
	onPrevious,
	onNext,
	labels,
	renderControl,
}: TableFooterProps) {
	const control = (
		name: TableFooterControl,
		label: string,
		icon: ReactNode,
		onClick: (() => void) | undefined
	) =>
		renderControl ? (
			renderControl(
				name,
				<Button
					type="button"
					variant="outline"
					size="icon-sm"
					aria-label={label}
					className={pager}
					disabled={!onClick}
					onClick={onClick}
				>
					{icon}
				</Button>
			)
		) : (
			<IconButton
				type="button"
				icon={icon}
				label={label}
				variant="outline"
				size="icon-sm"
				className={pager}
				disabled={!onClick}
				onClick={onClick}
			/>
		);
	return (
		<div
			data-slot="table-footer"
			className="sticky bottom-0 z-10 flex h-11 shrink-0 items-center gap-3 border-t border-border bg-card px-5 text-label text-muted-foreground"
		>
			<div className="flex min-w-0 items-center">{updated}</div>
			<span className="flex-1" />
			{range && <span>{range}</span>}
			<div className="flex gap-1">
				{control(
					"previous",
					labels?.previous ?? "Previous page",
					<ChevronLeftIcon aria-hidden className="size-3.5" />,
					onPrevious
				)}
				{control(
					"next",
					labels?.next ?? "Next page",
					<ChevronRightIcon aria-hidden className="size-3.5" />,
					onNext
				)}
			</div>
		</div>
	);
}
