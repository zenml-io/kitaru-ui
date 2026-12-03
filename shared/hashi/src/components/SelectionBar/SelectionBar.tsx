import type { ReactNode } from "react";
import { XIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

export interface SelectionBarProps {
	count: number;
	total: number;
	className?: string;
	onSelectAll: () => void;
	/** Disables selecting the current page when none of its rows can be selected. */
	selectAllDisabled?: boolean;
	onClear: () => void;
	actions: ReactNode;
	labels?: {
		selected?: (count: number) => string;
		selectAll?: (total: number) => string;
		clear?: string;
	};
}

export function SelectionBar({
	count,
	total,
	className,
	onSelectAll,
	selectAllDisabled,
	onClear,
	actions,
	labels,
}: SelectionBarProps) {
	const clearLabel = labels?.clear ?? "Clear selection";
	return (
		<div
			data-slot="selection-bar"
			className={cn(
				"border-muted bg-secondary @container flex h-13 shrink-0 items-center gap-2 border-b px-5",
				className
			)}
			onKeyDown={(event) => {
				if (event.key === "Escape" && !event.defaultPrevented) {
					event.preventDefault();
					event.stopPropagation();
					onClear();
				}
			}}
		>
			<Checkbox
				indeterminate
				aria-label={clearLabel}
				className="relative z-10 size-3.5 rounded-[2px] border-[1.5px] before:absolute before:-inset-2 data-[indeterminate]:text-card"
				onCheckedChange={onClear}
			/>
			<span className="ml-2 text-body font-medium whitespace-nowrap text-foreground @max-md:ml-1">
				{labels?.selected?.(count) ?? `${count} selected`}
			</span>
			<span aria-hidden className="text-faint-foreground">
				·
			</span>
			<button
				type="button"
				onClick={onSelectAll}
				disabled={selectAllDisabled}
				className="text-body whitespace-nowrap text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"
			>
				{labels?.selectAll?.(total) ?? `Select all ${total}`}
			</button>
			<span className="flex-1" />
			{actions}
			<IconButton
				type="button"
				icon={<XIcon aria-hidden className="size-3.5" />}
				label={clearLabel}
				keys="esc"
				aria-keyshortcuts="Escape"
				size="icon-sm"
				className="size-7 transition-none hover:bg-accent active:scale-100"
				onClick={onClear}
			/>
		</div>
	);
}
