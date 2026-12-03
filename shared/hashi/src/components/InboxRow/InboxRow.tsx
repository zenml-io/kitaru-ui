import type { ReactNode } from "react";
import { CheckIcon, MoreHorizontalIcon } from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";

export interface InboxRowProps {
	/** The bot's orb, 32 px */
	leading: ReactNode;
	title: ReactNode;
	/** "Hulk · started by Morning check · 2h ago", or the chat's error */
	meta: ReactNode;
	/** The meta line is the chat's error, in the destructive color */
	error?: boolean;
	/** The status pill, in a 104 px column so pills line up. A list under 448 px drops it: its group already names the status */
	status?: ReactNode;
	/** The row menu; see `InboxRowMenu` */
	menu?: ReactNode;
	/** Opens the chat; the title is the row's link */
	onOpen?: () => void;
	/** Under the meta line: answer buttons, Review, or an `InboxAnswered` tag */
	children?: ReactNode;
	className?: string;
}

/**
 * One chat in the inbox (Paper 03 I1). The whole row opens the chat; buttons inside it (answers, the menu) sit
 * above that target.
 */
export function InboxRow({
	leading,
	title,
	meta,
	error,
	status,
	menu,
	onOpen,
	children,
	className,
}: InboxRowProps) {
	return (
		<li
			data-slot="inbox-row"
			className={cn(
				"relative flex items-start gap-3 px-4 py-2.5 transition-colors duration-(--motion-feedback)",
				onOpen &&
					"hover:bg-secondary has-[[data-slot=inbox-row-open]:focus-visible]:bg-secondary",
				children && "pb-3",
				className
			)}
		>
			<span className="flex h-9 shrink-0 items-center">{leading}</span>
			<div className="flex min-w-0 grow basis-0 flex-col">
				{onOpen ? (
					<button
						type="button"
						data-slot="inbox-row-open"
						onClick={onOpen}
						className="cursor-pointer truncate text-left text-body font-medium text-foreground outline-none after:absolute after:inset-0"
					>
						{title}
					</button>
				) : (
					<span className="truncate text-body font-medium text-foreground">
						{title}
					</span>
				)}
				<span
					className={cn(
						"text-label truncate",
						error ? "text-destructive-text" : "text-muted-foreground"
					)}
				>
					{meta}
				</span>
				{children && (
					<div className="relative flex flex-wrap gap-2 pt-2.5">{children}</div>
				)}
			</div>
			{status !== undefined && (
				<span className="flex h-9 w-26 shrink-0 items-center @max-md:hidden">
					{status}
				</span>
			)}
			{menu && (
				<span className="relative flex h-9 shrink-0 items-center">{menu}</span>
			)}
		</li>
	);
}

export interface InboxRowMenuItem {
	disabled?: boolean;
	label: string;
	icon?: ReactNode;
	onSelect: () => void;
}

/** The row's ⋯ menu: Rename, Archive, Open in new tab. */
export function InboxRowMenu({
	label,
	items,
}: {
	/** The trigger's accessible name, e.g. "More for Weekly report" */
	label: string;
	items: InboxRowMenuItem[];
}) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				aria-label={label}
				className="flex size-7 cursor-pointer items-center justify-center rounded-(--control-radius) text-muted-foreground-text transition-colors duration-(--motion-feedback) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[popup-open]:bg-secondary"
			>
				<MoreHorizontalIcon aria-hidden className="size-4" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-50">
				{items.map((item) => (
					<DropdownMenuItem
						key={item.label}
						onClick={item.onSelect}
						disabled={item.disabled}
					>
						{item.icon}
						{item.label}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

/** Paper 03 I4: the answer just sent, in place of the buttons */
export function InboxAnswered({
	label,
	answer,
	note,
}: {
	/** "Answered" */
	label: string;
	answer: string;
	/** "Sent as a message" */
	note?: string;
}) {
	return (
		<span data-slot="inbox-answered" className="flex items-center gap-2">
			<span className="flex h-7 shrink-0 items-center gap-1.5 rounded-(--control-radius) bg-muted px-2 text-body">
				<CheckIcon
					aria-hidden
					className="size-3 shrink-0 text-muted-foreground-text"
				/>
				<span className="text-muted-foreground-text">{label}</span>
				<span aria-hidden className="text-muted-foreground-text">
					·
				</span>
				<span className="font-medium text-foreground">{answer}</span>
			</span>
			{note && (
				<span className="text-label text-tertiary-foreground">{note}</span>
			)}
		</span>
	);
}
