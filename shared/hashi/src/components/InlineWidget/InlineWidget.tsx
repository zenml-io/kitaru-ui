import {
	createContext,
	useContext,
	useEffect,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { ChevronRight, Maximize2 } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "../../primitives/button/button";
import { Skeleton } from "../../primitives/skeleton/skeleton";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "../../primitives/tooltip/tooltip";

/** Class for the icon link to the full screen, passed to a `LinkTo<X>` renderer. */
export const INLINE_WIDGET_FULL_SCREEN_CLASS =
	"shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-ring";

/** Content of the icon link to the full screen. */
export function InlineWidgetFullScreenIcon({
	label = "Open full screen",
}: {
	label?: string;
}) {
	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<span className="flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground" />
				}
			>
				<Maximize2 aria-hidden className="size-3.5" />
				<span className="sr-only">{label}</span>
			</TooltipTrigger>
			<TooltipContent side="bottom">{label}</TooltipContent>
		</Tooltip>
	);
}

export type InlineWidgetHeaderProps = {
	icon: ReactNode;
	/** The resource kind as a reader names it. */
	kind: string;
	title?: ReactNode;
	/** Status and counts shown after the title. */
	meta?: ReactNode;
	/** Header-end link to the full screen. */
	action?: ReactNode;
	/** Drops the border and header for a surface that names the resource itself. */
	frameless?: boolean;
};

type InlineWidgetCollapse = { collapsed: boolean; toggle: () => void };

const InlineWidgetCollapseContext = createContext<InlineWidgetCollapse | null>(
	null
);

const InlineWidgetStartCollapsedContext = createContext(false);

const InlineWidgetHeaderActionContext = createContext<ReactNode>(null);

/** Adds an action to the header of the widgets inside it, ahead of their own. */
export function InlineWidgetHeaderAction({
	action,
	children,
}: {
	action: ReactNode;
	children: ReactNode;
}) {
	return (
		<InlineWidgetHeaderActionContext.Provider value={action}>
			{children}
		</InlineWidgetHeaderActionContext.Provider>
	);
}

/** Starts the widgets inside it as their header alone. */
export function InlineWidgetStartCollapsed({
	value,
	children,
}: {
	value: boolean;
	children: ReactNode;
}) {
	return (
		<InlineWidgetStartCollapsedContext.Provider value={value}>
			{children}
		</InlineWidgetStartCollapsedContext.Provider>
	);
}

type InlineWidgetProps = InlineWidgetHeaderProps & {
	className?: string;
	children?: ReactNode;
};

/** Frame of a resource drawn inside a narrow column. */
export function InlineWidget({
	icon,
	kind,
	title,
	meta,
	action,
	frameless,
	className,
	children,
}: InlineWidgetProps) {
	const collapse = useContext(InlineWidgetCollapseContext);
	const collapsed = collapse?.collapsed ?? false;
	const surroundingAction = useContext(InlineWidgetHeaderActionContext);
	if (frameless)
		return (
			<section
				aria-label={kind}
				className={cn(
					// Sets the widget's own padding in from the edge to meet the panel's.
					"@container isolate w-full min-w-0 px-2 pb-2 text-sm text-foreground",
					className
				)}
			>
				{meta ? (
					<p className="px-3 pt-4 pb-1 text-xs text-muted-foreground">{meta}</p>
				) : null}
				{children}
			</section>
		);
	return (
		<section
			aria-label={typeof title === "string" ? `${kind} ${title}` : kind}
			className={cn(
				// Isolated so a raised piece inside never paints over what floats above the thread.
				"@container isolate my-2.5 w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card text-sm text-foreground",
				className
			)}
		>
			<header
				className={cn(
					"flex min-h-10 items-center gap-2 bg-muted/40 px-3 py-2",
					!collapsed && "border-b border-border"
				)}
			>
				{collapse ? (
					<button
						type="button"
						aria-expanded={!collapsed}
						aria-label={collapsed ? `Expand ${kind}` : `Collapse ${kind}`}
						onClick={collapse.toggle}
						className="-ml-1 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
					>
						<ChevronRight
							aria-hidden
							className={cn(
								"size-4 transition-transform",
								!collapsed && "rotate-90"
							)}
						/>
					</button>
				) : null}
				<span className="flex shrink-0 items-center text-muted-foreground [&_svg]:size-4">
					{icon}
				</span>
				<span className="shrink-0 text-xs text-muted-foreground">{kind}</span>
				<span className="flex min-w-0 flex-1 items-baseline gap-2">
					{title ? (
						<span className="truncate text-sm font-medium">{title}</span>
					) : null}
					{meta ? (
						<span className="shrink-0 truncate text-xs text-muted-foreground @max-sm:hidden">
							{meta}
						</span>
					) : null}
				</span>
				{surroundingAction}
				{action}
			</header>
			{/* Hidden rather than unmounted, so what was picked inside survives. */}
			<div hidden={collapsed}>{children}</div>
		</section>
	);
}

type InlineWidgetCollapsibleProps = InlineWidgetHeaderProps & {
	/** The widget itself, mounted once it has been opened. */
	children: ReactNode;
};

/** Lets the widget inside collapse to its header, and holds it back until first opened. */
export function InlineWidgetCollapsible({
	children,
	...header
}: InlineWidgetCollapsibleProps) {
	const startCollapsed = useContext(InlineWidgetStartCollapsedContext);
	const [collapsed, setCollapsed] = useState(startCollapsed);
	// A widget that was never opened mounts nothing, so it fetches nothing.
	const [opened, setOpened] = useState(!startCollapsed);
	const collapse = header.frameless
		? null
		: {
				collapsed,
				toggle: () => {
					setCollapsed(!collapsed);
					setOpened(true);
				},
			};
	return (
		<InlineWidgetCollapseContext.Provider value={collapse}>
			{collapse && !opened ? <InlineWidget {...header} /> : children}
		</InlineWidgetCollapseContext.Provider>
	);
}

export function InlineWidgetFailed({
	message,
	onRetry,
	className,
}: {
	message: string;
	onRetry: () => void;
	className?: string;
}) {
	return (
		<div
			role="alert"
			className={cn(
				"flex items-center justify-between gap-3 px-3 py-3",
				className
			)}
		>
			<p className="text-xs text-muted-foreground">{message}</p>
			<Button variant="outline" size="sm" onClick={onRetry}>
				Retry
			</Button>
		</div>
	);
}

export function InlineWidgetLoading({ className }: { className?: string }) {
	return (
		<div className={cn("flex flex-col gap-2 px-3 py-3", className)}>
			<Skeleton className="h-4 w-2/5" />
			<Skeleton className="h-4 w-4/5" />
			<Skeleton className="h-4 w-3/5" />
		</div>
	);
}

/** Label and value rows at the top of a widget body. */
export function InlineWidgetFacts({
	facts,
	className,
}: {
	facts: { label: string; value: ReactNode }[];
	className?: string;
}) {
	return (
		<dl
			className={cn(
				"grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 px-3 py-3 text-xs",
				className
			)}
		>
			{facts.map(({ label, value }) => (
				<div key={label} className="contents">
					<dt className="text-muted-foreground">{label}</dt>
					<dd className="min-w-0 truncate text-foreground">{value}</dd>
				</div>
			))}
		</dl>
	);
}

/** Line under a widget body saying how much of the resource is not shown. */
export function InlineWidgetMore({ children }: { children: ReactNode }) {
	return (
		<p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
			{children}
		</p>
	);
}

/** Long text held to a few lines until asked for, so it never scrolls on its own. */
export function InlineWidgetText({
	text,
	mono,
	className,
}: {
	text: string;
	mono?: boolean;
	className?: string;
}) {
	const [expanded, setExpanded] = useState(false);
	const [clamped, setClamped] = useState(false);
	const ref = useRef<HTMLParagraphElement>(null);

	useEffect(() => {
		const element = ref.current;
		// Expanded text has nothing cut off to measure, so the toggle stays as it was.
		if (!element || expanded) return;
		const observer = new ResizeObserver(() =>
			setClamped(element.scrollHeight > element.clientHeight + 1)
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [expanded, text]);

	return (
		<div className={cn("flex min-w-0 flex-col items-start gap-1", className)}>
			<p
				ref={ref}
				className={cn(
					"w-full min-w-0 wrap-anywhere",
					mono
						? "font-mono text-xs whitespace-pre-wrap"
						: "whitespace-pre-line",
					!expanded && "line-clamp-6"
				)}
			>
				{text}
			</p>
			{clamped ? (
				<Button
					size="sm"
					variant="ghost"
					onClick={() => setExpanded(!expanded)}
					className="-ml-1.5 h-5 shrink-0 px-1.5 text-xs font-medium text-primary-text"
				>
					{expanded ? "Show less" : "Show more"}
				</Button>
			) : null}
		</div>
	);
}
