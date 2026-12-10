import type { ComponentProps, ReactNode, Ref } from "react";

import { CellBadge } from "@zenml/hashi/components/CellBadge";
import { pressRowLink } from "@zenml/hashi/components/DataTable";
import { useFitCount } from "@zenml/hashi/hooks/use-fit-count";
import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@zenml/hashi/primitives/popover";
import {
	TOOLTIP_DELAY,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

interface BadgeListItem {
	key: string;
	/** The chip's text, and its line in the +N popover. */
	label: string;
	/** The full value behind a shortened label (an id), in a tooltip on the default chip; ignored with `renderItem`. */
	title?: string;
	/** Tints the chip (a resource's kind). Without one it is the filled neutral chip. */
	variant?: ComponentProps<typeof Badge>["variant"];
}

interface BadgeListProps<T extends BadgeListItem> {
	items: T[];
	/** Draws a chip of the caller's own (a tag pill). Put `className` on it: it decides whether the chip may shrink. */
	renderItem?: (item: T, className: string) => ReactNode;
	/** Extra classes for the +N chip, for a list whose chips have their own shape. */
	moreClassName?: string;
	className?: string;
}

/**
 * A table cell's list of names: as many chips as fit on one line, then a +N
 * button whose popover lists the rest on hover, tap or keyboard press. One
 * chip always shows.
 */
function BadgeList<T extends BadgeListItem>({
	items,
	renderItem,
	moreClassName,
	className,
}: BadgeListProps<T>) {
	const { rootRef, measureRef, fitCount } = useFitCount(
		items.map((item) => item.label).join("\n"),
		items.length
	);
	const rest = items.slice(fitCount);
	const chip = (item: T, chipClassName: string, measure = false) => {
		if (renderItem) return renderItem(item, chipClassName);
		const hinted = !measure && !!item.title;
		const badge = (
			<Badge
				key={item.key}
				variant={item.variant ?? "neutral"}
				emphasis={item.variant ? "light" : undefined}
				radius="sm"
				className={cn(
					"max-w-full min-w-0 tabular-nums",
					// Sits above a row's link overlay so the chip can be hovered
					hinted && "pointer-events-auto relative z-10",
					chipClassName
				)}
			>
				<span className="truncate">{item.label}</span>
			</Badge>
		);
		if (!hinted) return badge;
		return (
			<Tooltip key={item.key}>
				{/* The trigger's own data-slot would replace the badge's; the press
				    goes on to the row's link so the row still opens */}
				<TooltipTrigger
					data-slot="badge"
					tabIndex={0}
					onClick={pressRowLink}
					render={badge}
				/>
				<TooltipContent>{item.title}</TooltipContent>
			</Tooltip>
		);
	};

	return (
		<span
			ref={rootRef as Ref<HTMLSpanElement>}
			data-slot="badge-list"
			className={cn(
				"pointer-events-none relative flex w-full min-w-0 items-center gap-1 overflow-hidden",
				className
			)}
		>
			{items.slice(0, fitCount).map((item) => chip(item, "shrink"))}
			{rest.length > 0 && (
				<Popover>
					<PopoverTrigger
						openOnHover
						delay={TOOLTIP_DELAY}
						render={
							<button
								type="button"
								data-slot="badge-list-more"
								aria-label={`Show ${rest.length} more`}
								className="pointer-events-auto relative z-10 flex shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
								onClick={(event) => event.stopPropagation()}
							/>
						}
					>
						<CellBadge className={moreClassName}>+{rest.length}</CellBadge>
					</PopoverTrigger>
					<PopoverContent
						side="top"
						sideOffset={4}
						className="w-auto max-w-xs px-2.5 py-1.5 text-label text-balance shadow-sm"
					>
						{rest.map((item) => item.label).join(", ")}
					</PopoverContent>
				</Popover>
			)}
			<span
				ref={measureRef as Ref<HTMLSpanElement>}
				aria-hidden
				className="invisible absolute top-0 left-0 flex gap-1"
			>
				{items.map((item) => chip(item, "shrink-0", true))}
				<CellBadge className={cn("shrink-0", moreClassName)}>
					+{items.length}
				</CellBadge>
			</span>
		</span>
	);
}

export { BadgeList };
export type { BadgeListItem, BadgeListProps };
