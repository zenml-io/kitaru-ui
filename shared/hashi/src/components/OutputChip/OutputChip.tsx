import type { ComponentProps, ReactNode } from "react";
import { FilePlusIcon, ImageIcon, TerminalIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

import { DiffCount } from "../DiffCount/DiffCount";

export type OutputChipKind = "changes" | "commands" | "screens";

const icons = {
	changes: FilePlusIcon,
	commands: TerminalIcon,
	screens: ImageIcon,
} satisfies Record<OutputChipKind, unknown>;

export interface OutputChipProps extends Omit<
	ComponentProps<"button">,
	"children"
> {
	kind: OutputChipKind;
	/** "1 file changed", "3 commands" */
	label: ReactNode;
	/** Lines the change adds and removes, after the label */
	diff?: { added: number; removed: number };
}

/** What a bot reply produced, as one chip under it (Paper 07 B5); pressing it opens that part of the outputs. */
export function OutputChip({
	kind,
	label,
	diff,
	className,
	...props
}: OutputChipProps) {
	const Icon = icons[kind];
	return (
		<button
			type="button"
			{...props}
			data-slot="output-chip"
			data-kind={kind}
			className={cn(
				"border-border bg-secondary focus-visible:outline-ring text-label text-foreground hover:bg-muted flex h-7 max-w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-(--control-radius) border px-2 transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2",
				className
			)}
		>
			<Icon
				size={14}
				aria-hidden
				className="shrink-0 text-tertiary-foreground"
			/>
			<span data-slot="output-chip-label" className="min-w-0 truncate">
				{label}
			</span>
			{diff && <DiffCount added={diff.added} removed={diff.removed} />}
		</button>
	);
}

/** The chips under one reply, wrapping as the thread narrows */
export function OutputChips({ className, ...props }: ComponentProps<"ul">) {
	return (
		<ul
			{...props}
			data-slot="output-chips"
			className={cn("flex flex-wrap items-center gap-2", className)}
		/>
	);
}
