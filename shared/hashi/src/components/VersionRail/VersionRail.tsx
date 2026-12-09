import type { ReactNode } from "react";

import { StatusPill } from "@zenml/hashi/components/StatusPill";
import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";
import { Checkbox } from "@zenml/hashi/primitives/checkbox";

export interface VersionRailItem {
	id: string;
	label: string;
	stage?: { tone: "success" | "warning" | "off"; label: string };
	/** Quiet text on the right when a version has no stage, such as the day it was made */
	meta?: string;
}

/** What `renderLink` receives so a router link can look like the other rows. */
export interface VersionRailLinkProps {
	className: string;
	"aria-current"?: "page";
}

/** Lets a rail pick several versions: a Select control in the head, checkboxes on the rows and a bar at the foot. */
export interface VersionRailSelection {
	active: boolean;
	onActiveChange: (active: boolean) => void;
	selectedIds: readonly string[];
	onToggle: (id: string) => void;
	/** What the foot bar offers over the picked versions, such as a Delete button. */
	actions?: ReactNode;
	/** Class for the foot bar, such as an arrival animation. */
	barClassName?: string;
	labels?: {
		select?: string;
		done?: string;
		selected?: (count: number) => string;
		/** The accessible name of a row's checkbox. */
		row?: (label: string) => string;
	};
}

export interface VersionRailProps {
	title?: string;
	items: VersionRailItem[];
	selectedId?: string;
	/** Renders each row as a button that calls this. Ignored when `renderLink` is set. */
	onSelect?: (id: string) => void;
	/** More of the rail under the versions, such as where the open one came from */
	footer?: ReactNode;
	/** Wraps a row's content in the app's router link; spread `linkProps` on it. */
	renderLink?: (
		item: VersionRailItem,
		children: ReactNode,
		linkProps: VersionRailLinkProps
	) => ReactNode;
	/** Optional multi-select. Rows pick instead of open while it is active. */
	selection?: VersionRailSelection;
	className?: string;
}

const rowClass =
	"text-body flex h-9 w-full items-center gap-2 rounded-sm px-2.5 text-left transition-colors duration-(--motion-feedback) motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** A model's versions, newest first, each with its stage and the open one marked. */
export function VersionRail({
	title = "Versions",
	items,
	selectedId,
	onSelect,
	renderLink,
	footer,
	selection,
	className,
}: VersionRailProps) {
	const picking = selection?.active === true;
	const labels = selection?.labels;
	return (
		<nav
			data-slot="version-rail"
			aria-label={title}
			className={cn(
				"border-border flex w-65 shrink-0 flex-col gap-2 border-l px-5 py-6",
				className
			)}
			onKeyDown={(event) => {
				if (picking && event.key === "Escape" && !event.defaultPrevented) {
					event.preventDefault();
					selection.onActiveChange(false);
				}
			}}
		>
			<div className="flex h-6 items-center gap-2">
				<h2 className="grow text-label font-medium text-muted-foreground">
					{title}
				</h2>
				{selection && (
					<Button
						type="button"
						variant="ghost"
						size="xs"
						className="text-label text-muted-foreground"
						onClick={() => selection.onActiveChange(!picking)}
					>
						{picking ? (labels?.done ?? "Done") : (labels?.select ?? "Select")}
					</Button>
				)}
			</div>
			<ul className="flex flex-col gap-0.5">
				{items.map((item) => {
					const selected = item.id === selectedId;
					const linkProps: VersionRailLinkProps = {
						className: cn(
							rowClass,
							selected
								? "bg-muted text-foreground font-medium"
								: "text-keycap hover:bg-accent hover:text-foreground"
						),
						"aria-current": selected ? "page" : undefined,
					};
					const content = (
						<>
							<span className="min-w-0 grow truncate font-mono">
								{item.label}
							</span>
							{item.meta && (
								<span className="text-label text-tertiary-foreground">
									{item.meta}
								</span>
							)}
							{item.stage && (
								<StatusPill
									variant="stage"
									tone={item.stage.tone}
									label={item.stage.label}
									className={
										selected && item.stage.tone === "off"
											? "bg-background"
											: undefined
									}
								/>
							)}
						</>
					);
					if (picking) {
						const checked = selection.selectedIds.includes(item.id);
						return (
							<li key={item.id}>
								<div
									role="checkbox"
									aria-checked={checked}
									aria-label={
										labels?.row?.(item.label) ?? `Select ${item.label}`
									}
									tabIndex={0}
									className={cn(
										rowClass,
										"cursor-pointer",
										linkProps.className
									)}
									onClick={() => selection.onToggle(item.id)}
									onKeyDown={(event) => {
										if (event.key === " " || event.key === "Enter") {
											event.preventDefault();
											selection.onToggle(item.id);
										}
									}}
								>
									<Checkbox
										aria-hidden
										tabIndex={-1}
										checked={checked}
										className="pointer-events-none"
									/>
									{content}
								</div>
							</li>
						);
					}
					return (
						<li key={item.id}>
							{renderLink ? (
								renderLink(item, content, linkProps)
							) : (
								<button
									type="button"
									{...linkProps}
									onClick={() => onSelect?.(item.id)}
								>
									{content}
								</button>
							)}
						</li>
					);
				})}
			</ul>
			{footer}
			{picking && (
				<div
					data-slot="version-rail-bar"
					className={cn(
						"border-border bg-secondary mt-auto flex h-10 items-center gap-2 rounded-lg border pr-1 pl-3",
						selection.barClassName
					)}
				>
					<span className="grow text-body font-medium text-foreground">
						{labels?.selected?.(selection.selectedIds.length) ??
							`${selection.selectedIds.length} selected`}
					</span>
					{selection.actions}
				</div>
			)}
		</nav>
	);
}
