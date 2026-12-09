import {
	CircleSlashIcon,
	GitPullRequestIcon,
	LinkIcon,
	LoaderCircleIcon,
	PaperclipIcon,
	TriangleAlertIcon,
	XIcon,
	type LucideIcon,
} from "lucide-react";

import { cn } from "@zenml/hashi/lib/utils";

export type ContextChipKind = "attachment" | "url" | "github";
export type ContextChipTone =
	| "default"
	| "following"
	| "unavailable"
	| "destructive";

const icons = {
	attachment: PaperclipIcon,
	url: LinkIcon,
	github: GitPullRequestIcon,
} satisfies Record<ContextChipKind, unknown>;

const chip =
	"text-label flex h-6 font-medium max-w-60 min-w-0 shrink-0 items-center gap-1.5 rounded-(--control-radius) px-2";
// Inset edges, as a border would grow the chip past its neighbours.
const tones = {
	default: "bg-muted text-foreground",
	following:
		"text-muted-foreground hover:bg-muted hover:text-foreground outline-chip-border -outline-offset-1 outline-1 outline-dashed transition-colors duration-(--motion-feedback)",
	unavailable:
		"text-tertiary-foreground line-through hover:bg-muted outline-chip-border -outline-offset-1 outline-1 outline-dashed transition-colors duration-(--motion-feedback)",
	destructive:
		"bg-destructive-muted text-destructive-text ring-destructive ring-1 ring-inset",
} satisfies Record<ContextChipTone, string>;

const pressable =
	"hover:bg-accent focus-visible:outline-ring cursor-pointer transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2";

export type ContextChipProps = (
	| { kind: ContextChipKind; icon?: never }
	/** Any other kind of context, by its icon */
	| { kind?: never; icon: LucideIcon }
) & {
	label: string;
	/** `following`: suggested, not attached yet (it follows the page).
	 * `unavailable`: suggested, but left out of the message; a slashed circle
	 * stands in for the icon.
	 * `destructive`: the context cannot be used; a warning stands in for the icon */
	tone?: ContextChipTone;
	/** Still uploading: a spinner stands in for the icon */
	pending?: boolean;
	/** A remove button inside the chip, for a draft message */
	remove?: { label: string; onRemove: () => void };
	/** A link opens in a new tab */
	href?: string;
	/** A sent file opens its stored bytes. With `remove`, the label opens. */
	onOpen?: () => void;
	/** The open button's accessible name; defaults to the label */
	openLabel?: string;
	className?: string;
};

/** What a message refers to: a file it attaches or a link it points at. Removable in the composer, openable once sent. */
export function ContextChip({
	kind,
	icon,
	label,
	tone = "default",
	pending,
	remove,
	href,
	onOpen,
	openLabel,
	className,
}: ContextChipProps) {
	const Icon = pending
		? LoaderCircleIcon
		: tone === "destructive"
			? TriangleAlertIcon
			: tone === "unavailable"
				? CircleSlashIcon
				: (icon ?? icons[kind as ContextChipKind]);
	const chipClass = cn(chip, tones[tone], className);
	const body = (
		<>
			<Icon
				size={12}
				strokeWidth={2}
				aria-hidden
				className={cn(
					"shrink-0",
					tone !== "destructive" && "text-muted-foreground-text",
					pending && "animate-spin motion-reduce:animate-none"
				)}
			/>
			<span className="min-w-0 truncate">{label}</span>
		</>
	);
	if (href) {
		return (
			<a
				data-slot="context-chip"
				href={href}
				target="_blank"
				rel="noreferrer"
				className={cn(chipClass, pressable)}
			>
				{body}
			</a>
		);
	}
	if (onOpen && !remove) {
		return (
			<button
				data-slot="context-chip"
				type="button"
				aria-label={openLabel}
				onClick={onOpen}
				className={cn(chipClass, pressable)}
			>
				{body}
			</button>
		);
	}
	return (
		<span data-slot="context-chip" className={chipClass}>
			{onOpen ? (
				<button
					type="button"
					aria-label={openLabel}
					onClick={onOpen}
					className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-(--control-radius) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
				>
					{body}
				</button>
			) : (
				body
			)}
			{remove && (
				<button
					type="button"
					aria-label={remove.label}
					onClick={remove.onRemove}
					className={cn(
						"focus-visible:outline-ring relative -mr-0.5 flex size-3 shrink-0 cursor-pointer items-center justify-center rounded-(--control-radius) after:absolute after:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2",
						tone !== "destructive"
							? "text-tertiary-foreground hover:text-foreground"
							: "hover:text-destructive"
					)}
				>
					<XIcon aria-hidden size={12} strokeWidth={2} />
				</button>
			)}
		</span>
	);
}
