import type { ReactNode } from "react";

import { cn } from "@zenml/hashi/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";

// Each run and step status draws the glyph zenml-ui's ExecutionStatusIcon picks
// for it, with lucide 1.18 paths copied verbatim so no surface redraws one.

/**
 * The run and step statuses StatusMark draws: production's sixteen execution
 * statuses plus `unknown` and `pending`, a step that has not started yet.
 */
export type StatusMarkStatus =
	| "completed"
	| "failed"
	| "running"
	| "retrying"
	| "initializing"
	| "provisioning"
	| "resuming"
	| "stopping"
	| "cancelling"
	| "stopped"
	| "cancelled"
	| "cached"
	| "skipped"
	| "paused"
	| "retried"
	| "queued"
	| "unknown"
	| "pending";

export type StatusMarkSize = 12 | 14 | 16;

const ring = <circle cx="12" cy="12" r="10" />;
// The waiting glyph. Brands draw three bare dots; Kaizen draws lucide's
// circle-ellipsis so it matches the other ringed marks. The theme picks one
// through --status-mark-dots and --status-mark-ring-dots.
const ellipsis = (
	<>
		<g className="[display:var(--status-mark-dots)]">
			<circle cx="12" cy="12" r="1" />
			<circle cx="19" cy="12" r="1" />
			<circle cx="5" cy="12" r="1" />
		</g>
		<g className="[display:var(--status-mark-ring-dots)]">
			{ring}
			<path d="M17 12h.01" />
			<path d="M12 12h.01" />
			<path d="M7 12h.01" />
		</g>
	</>
);
// Lucide's circle-dashed, for something being set up.
const dashes = (
	<>
		<path d="M10.1 2.182a10 10 0 0 1 3.8 0" />
		<path d="M13.9 21.818a10 10 0 0 1-3.8 0" />
		<path d="M17.609 3.721a10 10 0 0 1 2.69 2.7" />
		<path d="M2.182 13.9a10 10 0 0 1 0-3.8" />
		<path d="M20.279 17.609a10 10 0 0 1-2.7 2.69" />
		<path d="M21.818 10.1a10 10 0 0 1 0 3.8" />
		<path d="M3.721 6.391a10 10 0 0 1 2.7-2.69" />
		<path d="M6.391 20.279a10 10 0 0 1-2.69-2.7" />
	</>
);
// Brands draw the waiting dots; Kaizen draws its own glyph, through the same switch.
// `turning` slowly spins Kaizen's glyph, for a dashed ring that's still being set up
const waitingAs = (kaizen: ReactNode, turning = false) => (
	<>
		<g className="[display:var(--status-mark-dots)]">
			<circle cx="12" cy="12" r="1" />
			<circle cx="19" cy="12" r="1" />
			<circle cx="5" cy="12" r="1" />
		</g>
		<g
			className={cn(
				"[display:var(--status-mark-ring-dots)]",
				turning &&
					"origin-center animate-[spin_8s_linear_infinite] [transform-box:fill-box] motion-reduce:animate-none"
			)}
		>
			{kaizen}
		</g>
	</>
);
const stop = (
	<>
		{ring}
		<rect x="9" y="9" width="6" height="6" rx="1" />
	</>
);

// Tones read brand tokens, so each brand paints its own status colors. Running
// and retrying stay on primary where ExecutionStatusIcon uses warning; a brand
// that wants production's families would map them through tokens.
const marks: Record<
	StatusMarkStatus,
	{ icon: ReactNode; tone: string; spin?: string }
> = {
	completed: {
		icon: (
			<>
				{ring}
				<path d="m9 12 2 2 4-4" />
			</>
		),
		tone: "text-(--status-mark-success)",
	},
	failed: {
		icon: (
			<>
				{ring}
				<line x1="12" x2="12" y1="8" y2="12" />
				<line x1="12" x2="12.01" y1="16" y2="16" />
			</>
		),
		tone: "text-(--status-mark-failed)",
	},
	running: {
		icon: <path d="M21 12a9 9 0 1 1-6.219-8.56" />,
		tone: "text-primary",
		// A slow turn reads as progress without pulling the eye off the row.
		spin: "animate-spin [animation-duration:5s] motion-reduce:animate-none",
	},
	retrying: {
		icon: (
			<>
				<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
				<path d="M21 3v5h-5" />
			</>
		),
		tone: "text-primary",
		spin: "animate-spin motion-reduce:animate-none",
	},
	initializing: {
		icon: waitingAs(dashes, true),
		tone: "text-(--status-mark-setup-tone)",
	},
	// Lucide's circle-dot-dashed under Kaizen
	provisioning: {
		icon: waitingAs(
			<>
				{dashes}
				<circle cx="12" cy="12" r="1" />
			</>,
			true
		),
		tone: "text-(--status-mark-setup-tone)",
	},
	resuming: {
		icon: (
			<>
				<path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z" />
				{ring}
			</>
		),
		tone: "text-primary",
	},
	stopping: { icon: ellipsis, tone: "text-secondary-foreground" },
	cancelling: { icon: ellipsis, tone: "text-secondary-foreground" },
	stopped: { icon: stop, tone: "text-secondary-foreground" },
	cancelled: { icon: stop, tone: "text-secondary-foreground" },
	cached: {
		icon: (
			<>
				<rect width="20" height="5" x="2" y="3" rx="1" />
				<path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
				<path d="M10 12h4" />
			</>
		),
		tone: "text-secondary-foreground",
	},
	skipped: {
		icon: (
			<>
				<path d="M21 4v16" />
				<path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z" />
			</>
		),
		tone: "text-secondary-foreground",
	},
	paused: {
		icon: (
			<>
				{ring}
				<line x1="10" x2="10" y1="15" y2="9" />
				<line x1="14" x2="14" y1="15" y2="9" />
			</>
		),
		tone: "text-secondary-foreground",
	},
	retried: {
		icon: (
			<>
				<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
				<path d="M3 3v5h5" />
			</>
		),
		tone: "text-secondary-foreground",
	},
	queued: {
		icon: (
			<>
				<path d="M5 22h14" />
				<path d="M5 2h14" />
				<path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
				<path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
			</>
		),
		tone: "text-secondary-foreground",
	},
	unknown: {
		icon: (
			<>
				{ring}
				<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
				<path d="M12 17h.01" />
			</>
		),
		tone: "text-tertiary-foreground",
	},
	// A plain ring: nothing has happened yet.
	pending: { icon: ring, tone: "text-faint-foreground" },
};

const tints: Record<string, string> = {
	"text-(--status-mark-success)": "bg-success/10",
	"text-(--status-mark-failed)": "bg-destructive/10",
	"text-primary": "bg-primary/10",
	"text-(--status-mark-setup-tone)": "bg-(--status-mark-setup-tone)/10",
};

/** A very light fill in a status's colour, for a chip that carries its mark;
 *  undefined for the grey statuses, which keep the chip's neutral fill. */
export function statusMarkTint(status: StatusMarkStatus): string | undefined {
	return tints[marks[status].tone];
}

/**
 * The text color class a status draws in, for marks beside the icon that
 * should read as the same status, such as a timeline bar.
 */
export function statusMarkTone(status: StatusMarkStatus) {
	return marks[status].tone;
}

/**
 * A run or step status icon. Without a `label` it is decorative, for rows
 * where the status word already sits beside it. With one, hovering shows the
 * label as a tooltip; pass `tooltip={false}` where a surrounding hover card
 * already names the status.
 */
export function StatusMark({
	status,
	label,
	tooltip = true,
	size = 14,
	className,
}: {
	status: StatusMarkStatus;
	label?: string;
	tooltip?: boolean;
	size?: StatusMarkSize;
	className?: string;
}) {
	const mark = marks[status];
	const icon = (
		<svg
			{...(label
				? { role: "img", "aria-label": label }
				: { "aria-hidden": true })}
			data-slot="status-mark"
			data-status={status}
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			className={cn("shrink-0", mark.tone, mark.spin, className)}
		>
			{mark.icon}
		</svg>
	);
	if (!label || !tooltip) return icon;
	return (
		<Tooltip>
			<TooltipTrigger render={<span className="flex w-fit shrink-0" />}>
				{icon}
			</TooltipTrigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}

/**
 * A row's 16px status mark as a button that filters its list by that status.
 * It sits above the row's link, so it takes the press.
 */
export function StatusMarkFilter({
	status,
	label,
	onFilter,
}: {
	status: StatusMarkStatus;
	/** The status as words: the tooltip and name read "Filter by {label}". */
	label: string;
	onFilter: () => void;
}) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<button
						type="button"
						aria-label={`Filter by ${label}`}
						onClick={onFilter}
						className="pointer-events-auto relative z-10 flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					/>
				}
			>
				<StatusMark status={status} size={16} />
			</TooltipTrigger>
			<TooltipContent>Filter by {label}</TooltipContent>
		</Tooltip>
	);
}
