import type { ReactNode } from "react";
import { ChevronRightIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@zenml/hashi/primitives/collapsible";

export interface DockSectionProps {
	title: string;
	/** At the head's end, e.g. a `DiffCount`; a `DockSectionCount` sits right after the title instead. */
	meta?: ReactNode;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
	children: ReactNode;
	className?: string;
}

/**
 * A folding section of the outputs card: a 44px head with a chevron, the title and a count, and the body under it.
 * Sections stack with a divider between them.
 */
export function DockSection({
	title,
	meta,
	open,
	defaultOpen,
	onOpenChange,
	children,
	className,
}: DockSectionProps) {
	return (
		<Collapsible
			open={open}
			defaultOpen={defaultOpen}
			onOpenChange={onOpenChange}
			data-slot="dock-section"
			className={cn("group/section", className)}
		>
			<h3>
				<CollapsibleTrigger className="group/dock flex h-11 w-full cursor-pointer items-center gap-2 border-t border-border px-4 text-left transition-colors duration-(--motion-feedback) group-first/section:border-t-0 group-first/section:pt-1 hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
					<ChevronRightIcon
						aria-hidden
						className="size-4 shrink-0 text-tertiary-foreground transition-transform duration-(--motion-feedback) ease-(--motion-ease-settle) group-data-[panel-open]/dock:rotate-90"
					/>
					<span className="grow truncate text-body font-medium text-foreground group-has-[[data-slot=dock-section-count]]/dock:grow-0">
						{title}
					</span>
					{meta}
				</CollapsibleTrigger>
			</h3>
			<CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--motion-glide) ease-(--motion-ease-settle) data-[ending-style]:h-0 data-[starting-style]:h-0">
				<div className="px-4 pb-3">{children}</div>
			</CollapsibleContent>
		</Collapsible>
	);
}

export interface DockSectionCountProps {
	value: number | string;
	/** A dot before the count while the section is still filling, e.g. a command running */
	live?: boolean;
}

/** The count right after a section's title, as a subtle mono badge. */
export function DockSectionCount({ value, live }: DockSectionCountProps) {
	return (
		<Badge
			data-slot="dock-section-count"
			variant="neutral"
			emphasis="light"
			className="mr-auto gap-1.5 font-mono tabular-nums"
		>
			{live && (
				<span aria-hidden className="size-1.5 rounded-full bg-primary" />
			)}
			{value}
		</Badge>
	);
}
