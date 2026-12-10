import { ActivityIcon, CheckIcon, CopyIcon, LockIcon } from "lucide-react";

import { useCopy } from "@zenml/hashi/hooks/use-copy";
import { cn } from "@zenml/hashi/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

export type SessionChipState = "default" | "deleted" | "other-workspace";

const chip =
	"inline-flex h-5 shrink-0 items-center gap-1 rounded-(--control-radius) border align-middle";
const id = "text-label text-foreground font-mono font-medium";

export type SessionChipProps = {
	/** The short ID shown in the chip */
	id: string;
	/** The whole ID: the hover tooltip, and what a click copies */
	fullId?: string;
	/** `deleted` strikes the ID through; `other-workspace` locks it */
	state?: SessionChipState;
	/** Said after the ID in the deleted and other-workspace states */
	note?: string;
	/** The copy button's accessible name; defaults to the full ID */
	copyLabel?: string;
	className?: string;
};

/** A session named inside a sentence: its short ID, copyable on click. */
export function SessionChip({
	id: shortId,
	fullId = shortId,
	state = "default",
	note,
	copyLabel,
	className,
}: SessionChipProps) {
	const { copied, copy } = useCopy();
	if (state === "deleted") {
		return (
			<span
				data-slot="session-chip"
				data-state={state}
				className={cn(
					chip,
					"border-input gap-1.5 border-dashed px-1.5",
					className
				)}
			>
				<Tooltip>
					<TooltipTrigger
						render={
							<span
								tabIndex={0}
								className={cn(id, "text-muted-foreground-text line-through")}
							/>
						}
					>
						{shortId}
					</TooltipTrigger>
					<TooltipContent className="font-mono">{fullId}</TooltipContent>
				</Tooltip>
				{note ? (
					<span className="text-label text-muted-foreground-text">{note}</span>
				) : null}
			</span>
		);
	}
	if (state === "other-workspace") {
		return (
			<span
				data-slot="session-chip"
				data-state={state}
				className={cn(
					chip,
					"bg-secondary border-border pr-1.5 pl-1.25",
					className
				)}
			>
				<LockIcon
					aria-hidden
					className="size-3 shrink-0 text-tertiary-foreground"
				/>
				<Tooltip>
					<TooltipTrigger render={<span tabIndex={0} className={id} />}>
						{shortId}
					</TooltipTrigger>
					<TooltipContent className="font-mono">{fullId}</TooltipContent>
				</Tooltip>
				{note ? (
					<span className="text-label text-muted-foreground-text">{note}</span>
				) : null}
			</span>
		);
	}
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<button
						type="button"
						data-slot="session-chip"
						data-state={state}
						aria-label={copyLabel ?? fullId}
						onClick={() => void copy(fullId)}
						className={cn(
							chip,
							"group/chip bg-secondary border-border hover:bg-muted hover:border-input focus-visible:outline-ring cursor-pointer pr-1.5 pl-1.25 transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2",
							className
						)}
					/>
				}
			>
				<ActivityIcon
					aria-hidden
					className="size-3 shrink-0 text-tertiary-foreground"
				/>
				<span className={id}>{shortId}</span>
				{copied ? (
					<CheckIcon aria-hidden className="size-3 shrink-0 text-success" />
				) : (
					<CopyIcon
						aria-hidden
						className="hidden size-3 shrink-0 text-muted-foreground group-hover/chip:block group-focus-visible/chip:block"
					/>
				)}
			</TooltipTrigger>
			<TooltipContent className="font-mono">{fullId}</TooltipContent>
		</Tooltip>
	);
}
