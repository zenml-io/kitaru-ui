import type { ReactNode } from "react";
import { cn } from "@zenml/hashi/lib/utils";

interface PageIdentityHeaderProps {
	/** Squared avatar / image on the far left. */
	avatar: ReactNode;
	/** Uppercase eyebrow rendered above the title — short labels work best. */
	pretitle?: ReactNode;
	/** The page name. Rendered as an h1. */
	title: string;
	/** Optional inline metadata sitting next to the title — tags, status,
	 *  member counts, etc. Wrapped in a flex row that wraps on overflow. */
	meta?: ReactNode;
	/** A quiet line under the title, e.g. where it came from and when. */
	subtitle?: ReactNode;
	/** Right-aligned cluster — stats, action buttons, member stack + ⋮ menu,
	 *  etc. A flex column so callers can stack multiple rows. */
	actions?: ReactNode;
	/**
	 * `"contained"` — centered to the app container, for pages whose content is
	 * centered the same way (org / workspace / project).
	 *
	 * `"full"` — edge-to-edge with a tighter gutter, for pages whose content is
	 * full-bleed (detail pages with side rails).
	 */
	width?: "contained" | "full";
	className?: string;
}

/**
 * Shared page-level identity header for entity detail and section pages.
 * Matches Paper artboards 4E6-0 (org), 5IE-0 family (workspace), and 4U8-0
 * (project). Each consumer fills the slots with its own content; the header
 * itself owns the container, alignment, and padding.
 *
 * No bottom border of its own: the usual composition is header + `TabsBar`,
 * sharing one `bg-card` surface, and the tab bar's `border-b` closes the
 * block. Without a tab bar the caller closes it — see
 * `ExperimentIdentityHeader`.
 *
 * Distinct from `IdentityBand`, the `bg-secondary` wrapper used by flow /
 * deployment detail pages.
 */
export function PageIdentityHeader({
	avatar,
	pretitle,
	title,
	meta,
	subtitle,
	actions,
	width = "contained",
	className,
}: PageIdentityHeaderProps) {
	return (
		<div className={cn("bg-card z-10", className)}>
			<div
				className={cn(
					"flex w-full flex-wrap items-center gap-4 py-4",
					width === "full" ? "px-6" : "container mx-auto px-8"
				)}
			>
				<div className="flex min-w-0 items-center gap-3">
					{avatar}
					<div className="flex min-w-0 flex-col items-start gap-0.5">
						{pretitle ? (
							<span className="text-2xs font-semibold tracking-[0.5px] text-muted-foreground uppercase">
								{pretitle}
							</span>
						) : null}
						<div className="flex flex-wrap items-center gap-3">
							<h1 className="line-clamp-1 text-lg font-semibold text-foreground">
								{title}
							</h1>
							{meta}
						</div>
						{subtitle ? (
							<div className="flex min-w-0 items-center gap-1.5 text-body text-muted-foreground-text">
								{subtitle}
							</div>
						) : null}
					</div>
				</div>
				{actions ? (
					<div className="ml-auto flex flex-col items-end gap-2">{actions}</div>
				) : null}
			</div>
		</div>
	);
}
