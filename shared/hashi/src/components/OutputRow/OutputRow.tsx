import type { ComponentProps, ReactNode } from "react";
import {
	BoxIcon,
	ChartPieIcon,
	ChartNoAxesColumnIcon,
	Columns2Icon,
	ExternalLinkIcon,
	FileDiffIcon,
	FileTextIcon,
	GitPullRequestIcon,
	SquareCheckBigIcon,
	SquareTerminalIcon,
	type LucideIcon,
} from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export type OutputKind =
	| "text"
	| "task"
	| "categorical"
	| "binned"
	| "code_change"
	| "comparison"
	| "link"
	| "pull_request"
	| "resource"
	/** A command the bot ran, listed beside what it made */
	| "command";

// Lucide marks, one per kind
const kindIcons: Record<OutputKind, LucideIcon> = {
	text: FileTextIcon,
	task: SquareCheckBigIcon,
	categorical: ChartPieIcon,
	binned: ChartNoAxesColumnIcon,
	code_change: FileDiffIcon,
	comparison: Columns2Icon,
	link: ExternalLinkIcon,
	pull_request: GitPullRequestIcon,
	resource: BoxIcon,
	command: SquareTerminalIcon,
};

/** The outline mark for an output's type. */
export function OutputKindIcon({
	kind,
	size = 14,
	className,
}: {
	kind: OutputKind;
	/** 12 in list rows and chips, 14 in tiles */
	size?: 12 | 14 | 16;
	className?: string;
}) {
	const Icon = kindIcons[kind];
	return <Icon aria-hidden size={size} className={cn("shrink-0", className)} />;
}

export interface OutputRowProps extends Omit<
	ComponentProps<"button">,
	"title" | "children"
> {
	/** `list`: a 32px row with the time at the end (panel lists). `tile`: a 52px row with a 36px icon tile and a line under the title (the card's changes) */
	variant?: "list" | "tile";
	kind: OutputKind;
	title: ReactNode;
	/** Set the title in mono, for a path */
	mono?: boolean;
	/** `list`: the time at the end. `tile`: the line under the title */
	meta?: ReactNode;
	/** The output open in the viewer; it keeps its ground when the list comes back */
	selected?: boolean;
}

/** One output a chat produced; pressing it opens the output. */
export function OutputRow({
	variant = "list",
	kind,
	title,
	mono,
	meta,
	selected,
	className,
	...props
}: OutputRowProps) {
	const tile = variant === "tile";
	return (
		<button
			type="button"
			{...props}
			aria-current={selected || undefined}
			data-slot="output-row"
			data-variant={variant}
			className={cn(
				"focus-visible:outline-ring flex w-full shrink-0 cursor-pointer items-center text-left transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:-outline-offset-2",
				tile
					? "-mx-2 h-11 w-[calc(100%+1rem)] gap-2.5 rounded-lg px-2"
					: "h-7 gap-2 rounded-sm px-2",
				selected ? "bg-accent" : "hover:bg-muted",
				className
			)}
		>
			{tile ? (
				<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
					<OutputKindIcon kind={kind} size={14} />
				</span>
			) : (
				<OutputKindIcon
					kind={kind}
					size={12}
					className="text-muted-foreground-text"
				/>
			)}
			{tile ? (
				<span className="flex min-w-0 flex-1 basis-0 flex-col gap-0.5">
					<span
						className={cn(
							"text-label text-foreground truncate",
							mono ? "font-mono" : "font-medium"
						)}
					>
						{title}
					</span>
					{meta && (
						<span className="flex gap-1.5 text-label text-muted-foreground-text">
							{meta}
						</span>
					)}
				</span>
			) : (
				<>
					<span
						className={cn(
							"text-label text-foreground min-w-0 flex-1 truncate",
							mono && "font-mono"
						)}
					>
						{title}
					</span>
					{meta && (
						<span className="shrink-0 text-micro text-muted-foreground-text tabular-nums">
							{meta}
						</span>
					)}
				</>
			)}
		</button>
	);
}
