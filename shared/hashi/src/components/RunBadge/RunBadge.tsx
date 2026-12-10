import { useRender } from "@base-ui/react/use-render";

import {
	StatusMark,
	statusMarkTone,
	type StatusMarkStatus,
} from "@zenml/hashi/components/StatusMark";
import { cn } from "@zenml/hashi/lib/utils";
import { Badge } from "@zenml/hashi/primitives/badge";

type RunBadgeVariant = "success" | "destructive" | "default" | "neutral";

// A status's badge fill follows the colour family its StatusMark draws in;
// the grey statuses, and a run without a status, keep the neutral fill.
const variants: Record<string, RunBadgeVariant> = {
	"text-(--status-mark-success)": "success",
	"text-(--status-mark-failed)": "destructive",
	"text-primary": "default",
};

// Hovering a linked badge deepens its own tint. `[a_&]` is a badge inside a
// host link, `[a&]` a badge rendered as the link; neither matches the row's
// stretched link, which sits beside the badge, not around it.
const hovers: Record<RunBadgeVariant, string> = {
	success: "[a_&]:hover:bg-success/25 [a&]:hover:bg-success/25",
	destructive: "[a_&]:hover:bg-destructive/25 [a&]:hover:bg-destructive/25",
	default: "[a_&]:hover:bg-primary/25 [a&]:hover:bg-primary/25",
	neutral:
		"[a_&]:hover:bg-accent [a_&]:hover:text-accent-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
};

/** The badge variant a run status tints with. */
function runBadgeVariant(
	status: StatusMarkStatus | null | undefined
): RunBadgeVariant {
	return (status && variants[statusMarkTone(status)]) || "neutral";
}

/** The link's own classes, for a host link that wraps the badge instead of rendering it. */
const runBadgeLinkClass =
	"pointer-events-auto relative z-10 inline-flex max-w-full min-w-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";

/**
 * A run referenced from a table cell: a square badge tinted in its status's
 * colour, its status mark, then its number (`#0423`) or short ID. The status
 * word stays in the accessible name. With `render` it links to the run.
 */
function RunBadge({
	status,
	statusLabel,
	children,
	render,
	className,
}: {
	status?: StatusMarkStatus | null;
	/** The status as words, read before the label by assistive tech. */
	statusLabel?: string;
	/** The run's number or short ID. */
	children: string;
	/** Makes it a link, e.g. `render={<Link to={href} />}`. */
	render?: useRender.ComponentProps<"span">["render"];
	className?: string;
}) {
	const variant = runBadgeVariant(status);
	return (
		<Badge
			render={render}
			data-status={status ?? undefined}
			variant={variant}
			emphasis="light"
			radius="sm"
			className={cn(
				"max-w-full min-w-0 font-sans tabular-nums transition-colors",
				hovers[variant],
				render && runBadgeLinkClass,
				className
			)}
		>
			{status && <StatusMark status={status} size={12} />}
			{statusLabel && <span className="sr-only">{statusLabel} </span>}
			<span className="truncate" title={children}>
				{children}
			</span>
		</Badge>
	);
}

export { RunBadge, runBadgeLinkClass };
