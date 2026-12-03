"use client";

import {
	Fragment,
	isValidElement,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentProps,
	type ReactElement,
	type ReactNode,
} from "react";
import { ChevronDown, EllipsisIcon } from "lucide-react";
import { useRender } from "@base-ui/react/use-render";

import { AskToggle } from "@zenml/hashi/components/AskToggle";
import { FindField } from "@zenml/hashi/components/FindField";
import type { OrbHue } from "@zenml/hashi/components/Orb";
import { cn } from "@zenml/hashi/lib/utils";
import { Button } from "@zenml/hashi/primitives/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@zenml/hashi/primitives/dropdown-menu";
import { IconButton } from "@zenml/hashi/primitives/icon-button";

export type PageHeaderCrumb = {
	/** Defaults to the label when the label is a string. */
	key?: string;
	label: ReactNode;
	onOpen?: () => void;
	/** Draws a level as a link (`<Link href=… />`) instead of a button. */
	render?: ReactElement;
	mono?: boolean;
	/** A mark drawn before the label, such as an agent's letter tile */
	before?: ReactNode;
	after?: ReactNode;
};

export type PageHeaderProps = {
	crumbs: readonly PageHeaderCrumb[];
	actions?: ReactNode;
	panel?: { shown: boolean; onToggle(): void; hide: string; show: string };
	/** A right panel's toggle, after Find, as the chat header's outputs toggle */
	sidePanel?: { shown: boolean; onToggle(): void; hide: string; show: string };
	scope?: ReactNode;
	/** Left out where the app has no search yet */
	find?: { label: string; onOpen(): void };
	/** The Ask toggle's state, or a toggle the app draws itself */
	ask?: PageHeaderAsk | ReactNode;
	/** The name of the ⋯ menu that holds the crumbs a narrow header folds */
	moreLabel?: string;
	/**
	 * Extra controls ahead of Find, such as an organization's links, that give way before the crumbs do: `full` while
	 * the crumbs fit beside it, else `compact`
	 */
	links?: { full: ReactNode; compact: ReactNode };
	className?: string;
};

type PageHeaderAsk = {
	hue: OrbHue;
	open: boolean;
	onToggle(): void;
	showLabel?: string;
	hideLabel?: string;
};

const isAskState = (ask: unknown): ask is PageHeaderAsk =>
	typeof ask === "object" &&
	ask !== null &&
	!isValidElement(ask) &&
	"hue" in ask;

const crumbKey = (crumb: PageHeaderCrumb, index: number) =>
	crumb.key ?? (typeof crumb.label === "string" ? crumb.label : String(index));

/**
 * A page's header row: an optional panel toggle, the breadcrumb, the page's actions, Find or ask, and the Ask toggle.
 * Narrow widths follow the nearest `@container`: Find collapses to its icon, and the header keeps its first level (the
 * scope, else the first crumb) and the page while the levels between fold into a ⋯ menu that opens on hover or press.
 */
export function PageHeader({
	crumbs,
	actions,
	panel,
	sidePanel,
	scope,
	find,
	ask,
	moreLabel = "Show hidden levels",
	links,
	className,
}: PageHeaderProps) {
	const folds = (index: number) =>
		index < crumbs.length - 1 && (scope ? true : index > 0);
	const folded = crumbs.filter((_, index) => folds(index));
	// The levels between also fold whenever the crumbs don't fit, at any width: the header's controls vary per page.
	// Unfolded, nothing in the crumbs shrinks, so an overflow measures the full row; folded, the scope then the page
	// name give way
	const navRef = useRef<HTMLElement>(null);
	const spacerRef = useRef<HTMLSpanElement>(null);
	const natural = useRef(0);
	const [squeezed, setSqueezed] = useState(false);
	// The links give way first: they turn compact before the crumbs fold, and come back after the crumbs unfold
	const linksRef = useRef<HTMLSpanElement>(null);
	const linksNatural = useRef(0);
	const compactWidth = useRef(0);
	const [compact, setCompact] = useState(false);
	const hasLinks = links !== undefined;
	useLayoutEffect(() => {
		const nav = navRef.current;
		const spacer = spacerRef.current;
		if (!nav || !spacer) return;
		const fit = () => {
			if (compact && linksRef.current)
				compactWidth.current = linksRef.current.offsetWidth;
			if (!squeezed) {
				if (nav.scrollWidth > nav.clientWidth + 1) {
					if (hasLinks && !compact) {
						linksNatural.current = linksRef.current?.offsetWidth ?? 0;
						setCompact(true);
						return;
					}
					natural.current = nav.scrollWidth;
					setSqueezed(true);
				} else if (
					hasLinks &&
					compact &&
					spacer.clientWidth >= linksNatural.current - compactWidth.current
				) {
					setCompact(false);
				}
			} else if (nav.clientWidth + spacer.clientWidth >= natural.current) {
				setSqueezed(false);
			}
		};
		fit();
		const observer = new ResizeObserver(fit);
		if (nav.parentElement) observer.observe(nav.parentElement);
		// The header keeps its size while its crumbs change: a name that loads, or a level that portals in
		const content = new MutationObserver(fit);
		content.observe(nav, {
			childList: true,
			subtree: true,
			characterData: true,
		});
		return () => {
			observer.disconnect();
			content.disconnect();
		};
	}, [squeezed, compact, hasLinks]);
	const trail = crumbs.map(crumbKey).join("/");
	// Another page's crumbs measure afresh
	const [measuredTrail, setMeasuredTrail] = useState(trail);
	if (measuredTrail !== trail) {
		setMeasuredTrail(trail);
		setSqueezed(false);
		setCompact(false);
	}
	const middleHidden = squeezed ? "hidden" : "@max-lg:hidden";
	const moreShown = squeezed ? "inline" : "hidden @max-lg:inline";
	// Squeezed in a narrow header, the scope goes rather than leaving a sliver, and the slash after it with it
	const afterScope = scope && squeezed ? "@max-sm:hidden" : undefined;
	return (
		<header
			data-slot="page-header"
			className={cn(
				"border-border flex h-14 shrink-0 items-center gap-2 border-b pr-5",
				panel ? "pl-3" : scope ? "pl-3.5" : "pl-5",
				className
			)}
		>
			{panel && (
				<IconButton
					type="button"
					variant="ghost"
					size="icon-sm"
					label={panel.shown ? panel.hide : panel.show}
					keys="⌘."
					tooltipSide="bottom"
					aria-keyshortcuts="Meta+Period"
					onClick={panel.onToggle}
					icon={<PanelIcon side="left" />}
					className="text-secondary-foreground hover:bg-accent"
				/>
			)}
			<nav
				ref={navRef}
				aria-label="Breadcrumb"
				className="flex min-w-0 items-center gap-1.5 text-body"
			>
				{scope && (
					// The scope gives way before the page's own name does
					<span
						className={cn(
							"flex items-center gap-1.5",
							squeezed ? "min-w-0 shrink-[999] @max-sm:hidden" : "shrink-0"
						)}
					>
						{scope}
					</span>
				)}
				{crumbs.map((crumb, index) => {
					const last = index === crumbs.length - 1;
					const middle = folds(index) ? middleHidden : undefined;
					return (
						<Fragment key={crumbKey(crumb, index)}>
							{folded[0] === crumb && (
								<>
									<span
										aria-hidden
										className={cn(
											"text-faint-foreground",
											moreShown,
											afterScope
										)}
									>
										/
									</span>
									<span
										className={cn(
											"shrink-0",
											squeezed ? "flex" : "hidden @max-lg:flex"
										)}
									>
										<DropdownMenu>
											<DropdownMenuTrigger
												openOnHover
												delay={80}
												render={
													<Button
														variant="ghost"
														size="icon-xs"
														aria-label={moreLabel}
														className="-mx-1 text-secondary-foreground hover:bg-accent hover:text-foreground data-[popup-open]:bg-accent"
													/>
												}
											>
												<EllipsisIcon aria-hidden className="size-3.5" />
											</DropdownMenuTrigger>
											<DropdownMenuContent
												align="start"
												sideOffset={6}
												aria-label={moreLabel}
												className="w-50 border-border bg-card p-1.5 text-foreground shadow-none [--menu-padding:--spacing(1.5)]"
											>
												{folded.map((other, otherIndex) => (
													<DropdownMenuItem
														key={crumbKey(other, otherIndex)}
														render={other.render}
														onClick={() => other.onOpen?.()}
														className="h-8 px-2 py-0 text-body text-foreground"
													>
														<span className="min-w-0 flex-1 truncate">
															{other.label}
														</span>
													</DropdownMenuItem>
												))}
											</DropdownMenuContent>
										</DropdownMenu>
									</span>
								</>
							)}
							{(index > 0 || scope) && (
								<span
									aria-hidden
									className={cn(
										"text-faint-foreground",
										middle,
										index === 0 && afterScope
									)}
								>
									/
								</span>
							)}
							{last ? (
								<>
									{crumb.before}
									{/* Squeezed, what follows the page's name gives way well before the name does, and goes in a narrow header */}
									<h1
										aria-current="page"
										className={cn(
											"text-foreground min-w-0 truncate font-medium",
											crumb.mono && "font-mono",
											!squeezed && "shrink-0"
										)}
									>
										{crumb.label}
									</h1>
									{crumb.after && (
										<span
											className={cn(
												"flex items-center gap-1.5 @max-sm:hidden",
												squeezed
													? "min-w-0 shrink-[99] overflow-hidden"
													: "shrink-0"
											)}
										>
											{crumb.after}
										</span>
									)}
								</>
							) : crumb.render ? (
								<CrumbLink crumb={crumb} className={middle} />
							) : crumb.onOpen ? (
								<button
									type="button"
									onClick={crumb.onOpen}
									className={cn(
										"text-secondary-foreground hover:text-foreground focus-visible:outline-ring -mx-1 flex shrink-0 items-center gap-1.5 rounded-sm px-1 transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2",
										crumb.mono && "font-mono",
										middle
									)}
								>
									{crumb.before}
									{crumb.label}
								</button>
							) : (
								<span
									className={cn(
										"text-secondary-foreground flex shrink-0 items-center gap-1.5",
										crumb.mono && "font-mono",
										middle
									)}
								>
									{crumb.before}
									{crumb.label}
								</span>
							)}
						</Fragment>
					);
				})}
			</nav>
			<span ref={spacerRef} className="flex-1" />
			{actions}
			{links && (
				<span ref={linksRef} className="flex shrink-0 items-center gap-1">
					{compact ? links.compact : links.full}
				</span>
			)}
			{find && <FindField label={find.label} onOpen={find.onOpen} />}
			{sidePanel && (
				// No pressed look: the panel shows the state, so only the tooltip flips
				<IconButton
					type="button"
					variant="ghost"
					size="icon-sm"
					label={sidePanel.shown ? sidePanel.hide : sidePanel.show}
					tooltipSide="bottom"
					onClick={sidePanel.onToggle}
					icon={<PanelIcon side="right" />}
					className="text-secondary-foreground hover:bg-accent"
				/>
			)}
			{isAskState(ask) ? (
				<AskToggle
					hue={ask.hue}
					open={ask.open}
					onToggle={ask.onToggle}
					showLabel={ask.showLabel}
					hideLabel={ask.hideLabel}
				/>
			) : (
				ask
			)}
		</header>
	);
}

/** The Kaizen chat header's panel glyph: a wide frame split near one edge */
function PanelIcon({ side }: { side: "left" | "right" }) {
	return (
		<svg
			width={14}
			height={14}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden
		>
			<rect x="3" y="4" width="18" height="16" rx="2" />
			<path d={side === "left" ? "M9 4v16" : "M15 4v16"} />
		</svg>
	);
}

function CrumbLink({
	crumb,
	className,
}: {
	crumb: PageHeaderCrumb;
	className?: string;
}) {
	return useRender({
		render: crumb.render!,
		props: {
			className: cn(
				"text-secondary-foreground hover:text-foreground focus-visible:outline-ring -mx-1 flex shrink-0 items-center gap-1.5 rounded-sm px-1 transition-colors duration-(--motion-feedback) focus-visible:outline-2 focus-visible:outline-offset-2",
				crumb.mono && "font-mono",
				className
			),
			children: (
				<>
					{crumb.before}
					{crumb.label}
				</>
			),
		},
	});
}

/** A scope level that opens a menu: quiet at rest, a chip while hovered or open. Spread a menu trigger's props onto it. */
export function PageHeaderScopeButton({
	className,
	children,
	...props
}: ComponentProps<"button">) {
	return (
		<button
			type="button"
			{...props}
			className={cn(
				"text-body text-keycap hover:bg-muted hover:text-foreground data-[popup-open]:bg-muted data-[popup-open]:text-foreground focus-visible:outline-ring flex h-7 min-w-0 items-center gap-1.5 overflow-hidden rounded-sm px-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2",
				className
			)}
		>
			{children}
			<ChevronDown
				aria-hidden
				strokeWidth={2.5}
				className="size-3 shrink-0 text-tertiary-foreground"
			/>
		</button>
	);
}

/** The slash between two scope levels. */
export function PageHeaderSlash() {
	return (
		<span aria-hidden className="text-faint-foreground">
			/
		</span>
	);
}
