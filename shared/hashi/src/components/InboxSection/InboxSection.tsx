import { useId, type ReactNode } from "react";
import { ChevronRightIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@zenml/hashi/primitives/collapsible";

export interface InboxSectionProps {
	title: string;
	/** Omit until the backend can supply a status total. */
	count?: number;
	/** The group that needs you: a warning dot and the title in full foreground */
	attention?: boolean;
	/** Folds behind a chevron, as the other groups do once nothing needs you (Paper 03 I3) */
	collapsible?: boolean;
	defaultOpen?: boolean;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	children: ReactNode;
	className?: string;
}

/** One status group of the chats inbox (Paper 03 I1): a caps label with its count, then the group's list. */
export function InboxSection({
	title,
	count,
	attention,
	collapsible,
	defaultOpen = true,
	open,
	onOpenChange,
	children,
	className,
}: InboxSectionProps) {
	const headingId = useId();
	const label = (
		<>
			<span
				id={headingId}
				className={cn(
					"text-eyebrow",
					attention ? "text-foreground" : "text-muted-foreground-text"
				)}
			>
				{title}
			</span>
			{count !== undefined && (
				<span className="text-label text-tertiary-foreground tabular-nums">
					{count}
				</span>
			)}
		</>
	);

	if (!collapsible) {
		return (
			<section
				aria-labelledby={headingId}
				data-slot="inbox-section"
				className={cn("flex flex-col gap-3", className)}
			>
				<h2 className="flex h-4 shrink-0 items-center gap-2">
					{attention && (
						<span
							aria-hidden
							className="size-2 shrink-0 rounded-full bg-warning"
						/>
					)}
					{label}
				</h2>
				{children}
			</section>
		);
	}

	return (
		<Collapsible
			open={open}
			defaultOpen={defaultOpen}
			onOpenChange={onOpenChange}
			render={<section aria-labelledby={headingId} />}
			data-slot="inbox-section"
			className={cn("flex flex-col", className)}
		>
			<h2>
				<CollapsibleTrigger className="group/inbox flex h-4 cursor-pointer items-center gap-2 rounded-(--control-radius) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
					<ChevronRightIcon
						aria-hidden
						className="size-3 shrink-0 text-muted-foreground-text transition-transform duration-(--motion-feedback) ease-(--motion-ease-settle) group-data-[panel-open]/inbox:rotate-90"
					/>
					{label}
				</CollapsibleTrigger>
			</h2>
			<CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--motion-glide) ease-(--motion-ease-settle) data-[ending-style]:h-0 data-[starting-style]:h-0">
				<div className="pt-3">{children}</div>
			</CollapsibleContent>
		</Collapsible>
	);
}
