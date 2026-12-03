"use client";

import {
	useEffect,
	useRef,
	useState,
	type ComponentProps,
	type ReactElement,
	type ReactNode,
} from "react";

import { ChevronDown } from "lucide-react";

import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@zenml/hashi/primitives/tooltip";
import { cn } from "@zenml/hashi/lib/utils";

/**
 * A tile's tooltip, kept shut while the menu the tile opens is showing, so the
 * label never covers the menu's first item.
 */
function useTileTooltip() {
	// Typed as the default button; a link or menu trigger passed as `render` gets it too
	const ref = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);

	// A menu trigger reports its open menu with aria-expanded. Not data-popup-open: the tooltip sets that on the tile
	// itself, which would shut the tooltip the moment it opens.
	const menuOpen = () => ref.current?.getAttribute("aria-expanded") === "true";

	useEffect(() => {
		const trigger = ref.current;
		if (!trigger) return;
		const observer = new MutationObserver(() => {
			if (menuOpen()) setOpen(false);
		});
		observer.observe(trigger, { attributeFilter: ["aria-expanded"] });
		return () => observer.disconnect();
	}, []);

	const onOpenChange = (next: boolean) => setOpen(next && !menuOpen());

	return { ref, open, onOpenChange };
}

const pressable =
	"focus-visible:outline-ring transition-[background-color,color,scale] duration-(--motion-feedback) ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.96]";

/**
 * The app rail: a 64px column of icon tiles. The items, their labels and their
 * routes belong to the app; the rail only lays them out and scrolls its foot
 * into view on short windows.
 */
export function Rail({
	label = "Main",
	children,
	className,
}: {
	/** Names the navigation landmark. */
	label?: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<nav
			aria-label={label}
			data-slot="rail"
			className={cn(
				"flex w-16 shrink-0 [scrollbar-width:none] flex-col items-center gap-1.5 overflow-y-auto py-4",
				className
			)}
		>
			{children}
		</nav>
	);
}

/**
 * One icon tile with a tooltip naming it and, when given, its shortcut. Pass `render` to draw it as a link
 * (`<Link href=… />`) or as a menu trigger; it is a button otherwise.
 */
export function RailItem({
	label,
	icon,
	active,
	keys,
	dot,
	disabled,
	note,
	render,
	onClick,
	className,
}: {
	label: string;
	icon: ReactNode;
	/** Marks the tile as the current page. */
	active?: boolean;
	/** The item's shortcut as keycaps, one per key of a chord. */
	keys?: readonly string[];
	/** An attention dot on the tile's corner. */
	dot?: boolean;
	/** Shows the tile but takes no action: no link, `aria-disabled`, muted. It stays focusable so its tooltip can say why. */
	disabled?: boolean;
	/** A quieter second phrase in the tooltip, e.g. why the tile is disabled. */
	note?: ReactNode;
	render?: ReactElement;
	onClick?: () => void;
	className?: string;
}) {
	const { ref: tooltipRef, open, onOpenChange } = useTileTooltip();
	return (
		<Tooltip open={open} onOpenChange={onOpenChange}>
			<TooltipTrigger
				ref={tooltipRef}
				render={(!disabled && render) || <button type="button" />}
				data-rail-item=""
				aria-label={label}
				aria-current={active && !disabled ? "page" : undefined}
				aria-disabled={disabled || undefined}
				onClick={disabled ? undefined : onClick}
				className={cn(
					pressable,
					"relative grid size-10 shrink-0 place-items-center rounded-lg",
					disabled
						? "text-faint-foreground cursor-default active:scale-100"
						: active
							? "bg-card text-foreground shadow-(--shadow-active)"
							: "text-secondary-foreground hover:bg-accent hover:text-foreground data-[popup-open]:bg-accent data-[popup-open]:text-foreground",
					className
				)}
			>
				{icon}
				{dot && (
					<span
						aria-hidden
						className="absolute top-1.5 right-1.5 size-2 rounded-full border-2 border-background bg-warning"
					/>
				)}
			</TooltipTrigger>
			<TooltipContent side="right" keys={keys} note={note}>
				{label}
			</TooltipContent>
		</Tooltip>
	);
}

/** The org tile at the rail's top; `render` is usually the org menu's trigger. */
export function RailOrg({
	label,
	mark,
	render,
}: {
	/** The org's name, for the tooltip and the button's label. */
	label: string;
	/** A 28px org mark. */
	mark: ReactNode;
	render?: ReactElement;
}) {
	const { ref: tooltipRef, open, onOpenChange } = useTileTooltip();
	return (
		<Tooltip open={open} onOpenChange={onOpenChange}>
			<TooltipTrigger
				ref={tooltipRef}
				render={render ?? <button type="button" />}
				aria-label={label}
				className={cn(
					pressable,
					"bg-card grid size-10 shrink-0 place-items-center rounded-lg shadow-(--shadow-active)"
				)}
			>
				{mark}
			</TooltipTrigger>
			<TooltipContent side="right">{label}</TooltipContent>
		</Tooltip>
	);
}

/** The user's avatar at the rail's foot; `render` is usually the account menu's trigger. */
export function RailAccount({
	label,
	avatar,
	render,
}: {
	label: string;
	/** A 32px avatar, and any badge pinned to its corner. */
	avatar: ReactNode;
	render?: ReactElement;
}) {
	const { ref: tooltipRef, open, onOpenChange } = useTileTooltip();
	return (
		<Tooltip open={open} onOpenChange={onOpenChange}>
			<TooltipTrigger
				ref={tooltipRef}
				render={render ?? <button type="button" />}
				aria-label={label}
				className={cn(
					pressable,
					"relative mt-1.5 grid size-8 shrink-0 place-items-center rounded-full"
				)}
			>
				{avatar}
			</TooltipTrigger>
			<TooltipContent side="right">{label}</TooltipContent>
		</Tooltip>
	);
}

export function RailDivider() {
	return <div aria-hidden className="my-1 h-px w-5 shrink-0 bg-input" />;
}

/** Pushes the items after it to the rail's foot. */
export function RailSpacer() {
	return <div className="min-h-2 flex-1" />;
}

/** The gap under the rail's top tile. */
export function RailGap() {
	return <div className="h-2.5 w-px shrink-0" />;
}

/**
 * One product's items under its workspace tile, in a bordered well, so the
 * items read as belonging to that workspace.
 */
export function RailGroup({
	label,
	children,
	className,
}: {
	/** Names the group, e.g. the workspace. */
	label: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			role="group"
			aria-label={label}
			data-slot="rail-group"
			className={cn(
				"border-border bg-secondary flex w-12 shrink-0 flex-col items-center gap-1.5 rounded-xl border py-1",
				className
			)}
		>
			{children}
		</div>
	);
}

/**
 * The workspace tile at the top of a RailGroup. The avatar opens the
 * workspace's home (pass a link as `render`); the chevron badge is the app's
 * switcher trigger, passed in as `switcher` (usually RailWorkspaceSwitch
 * inside a menu).
 */
export function RailWorkspace({
	label,
	avatar,
	note,
	active,
	render,
	onClick,
	switcher,
}: {
	/** The workspace's name, for the tooltip and the button's label. */
	label: string;
	/** A quieter second phrase in the tooltip, e.g. where pressing the tile goes. */
	note?: string;
	/** A 32px workspace avatar. */
	avatar: ReactNode;
	active?: boolean;
	render?: ReactElement;
	onClick?: () => void;
	switcher: ReactNode;
}) {
	return (
		<div
			className={cn(
				"relative grid size-10 shrink-0 place-items-center rounded-lg transition-[background-color] duration-(--motion-feedback) ease-out",
				active && "bg-card shadow-(--shadow-active)"
			)}
		>
			<Tooltip>
				<TooltipTrigger
					render={render ?? <button type="button" />}
					aria-label={label}
					aria-current={active ? "page" : undefined}
					onClick={onClick}
					className={cn(pressable, "grid size-8 place-items-center rounded-lg")}
				>
					{avatar}
				</TooltipTrigger>
				<TooltipContent side="right" note={note}>
					{label}
				</TooltipContent>
			</Tooltip>
			<div className="absolute top-[21px] left-[27px]">{switcher}</div>
		</div>
	);
}

/** The 16px chevron badge on a RailWorkspace; spread a menu trigger's props onto it. */
export function RailWorkspaceSwitch({
	className,
	...props
}: ComponentProps<"button">) {
	return (
		<button
			type="button"
			{...props}
			className={cn(
				"border-border bg-card text-muted-foreground hover:text-foreground focus-visible:outline-ring data-[popup-open]:text-foreground relative grid size-4 place-items-center rounded-full border transition-[color,scale] duration-(--motion-feedback) ease-out after:absolute after:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.9]",
				className
			)}
		>
			<ChevronDown aria-hidden className="size-2.5" strokeWidth={2.5} />
		</button>
	);
}
