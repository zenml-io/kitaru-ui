import * as React from "react";
import { cva } from "class-variance-authority";
import {
	AnimatePresence,
	motion,
	type TargetAndTransition,
} from "motion/react";

import { useMotionPreference } from "@zenml/hashi/hooks/use-motion-preference";
import {
	clampPanelWidth,
	panelSize,
	resizeEdge,
	sidePresence,
	slotLayout,
	slotPresence,
	type PanelSize,
} from "@zenml/hashi/lib/layout-motion";
import { ease, slot } from "@zenml/hashi/lib/motion";
import { cn } from "@zenml/hashi/lib/utils";

/**
 * A row whose panels push the content aside instead of covering it. The
 * content takes the claimed or released width at once; panels only fade, and
 * the right slot also shifts by its offset. Panels leave through popLayout, so
 * the content widens the moment a panel starts to fade.
 */
function PushLayout({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="push-layout"
			className={cn("relative flex min-w-0 flex-1 overflow-hidden", className)}
			{...props}
		/>
	);
}

/** The content between the panels: it takes whatever width they leave. */
function PushLayoutContent({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="push-layout-content"
			className={cn("relative flex min-w-0 flex-1 flex-col", className)}
			{...props}
		/>
	);
}

const edgeVariants = cva(
	// A 9 px hit area centered on the panel's border, over both sides
	"group/edge absolute inset-y-0 z-10 w-2.25 cursor-col-resize touch-none outline-none max-sm:hidden",
	{
		variants: {
			side: {
				left: "-right-1",
				right: "-left-1",
			},
		},
	}
);

type PushLayoutEdgeProps = Omit<
	React.ComponentProps<"div">,
	"onResize" | "children"
> & {
	/** Where the panel sits, so dragging toward the content always widens it */
	side: "left" | "right";
	width: number;
	min: number;
	max: number;
	/** Double-click returns to this width */
	defaultWidth: number;
	onResize(width: number): void;
	/** Dragging past the minimum, or Enter, hides the panel through this */
	onCollapse?: () => void;
	label: string;
};

/**
 * The draggable edge between a panel and the content it pushes: invisible at
 * rest, a 2 px line with a grip on hover or focus. Arrow keys step it, Home and
 * End jump to the limits, double-click restores the default width.
 */
function PushLayoutEdge({
	side,
	width,
	min,
	max,
	defaultWidth,
	onResize,
	onCollapse,
	label,
	className,
	...props
}: PushLayoutEdgeProps) {
	const drag = React.useRef<{ x: number; width: number } | null>(null);
	const [resizing, setResizing] = React.useState(false);
	const clamp = (next: number) => clampPanelWidth(next, min, max);
	const toward = side === "right" ? -1 : 1;
	// A drag that ends by unmount (the panel collapsed or closed) must not leave the page's resize cursor behind
	React.useEffect(
		() => () => document.documentElement.removeAttribute("data-push-resizing"),
		[]
	);

	const endDrag = (edge: HTMLDivElement) => {
		drag.current = null;
		setResizing(false);
		document.documentElement.removeAttribute("data-push-resizing");
		// A drag isn't a keyboard visit, so the edge shouldn't stay lit as focused once it ends
		edge.blur();
	};
	const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		if (event.button !== 0) return;
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = { x: event.clientX, width };
		setResizing(true);
		document.documentElement.setAttribute("data-push-resizing", "");
	};
	const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		if (!drag.current) return;
		const next = drag.current.width + (event.clientX - drag.current.x) * toward;
		if (onCollapse && next < min - resizeEdge.collapseSlack) {
			// The panel reopens at the width it had before this drag, not squeezed to the minimum
			onResize(clamp(drag.current.width));
			event.currentTarget.releasePointerCapture(event.pointerId);
			endDrag(event.currentTarget);
			onCollapse();
			return;
		}
		onResize(clamp(next));
	};
	const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
		if (drag.current) endDrag(event.currentTarget);
	};
	const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const step = event.shiftKey
			? resizeEdge.keyStep * resizeEdge.shiftFactor
			: resizeEdge.keyStep;
		const delta =
			event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
		if (delta !== 0) {
			event.preventDefault();
			onResize(clamp(width + delta * toward));
		} else if (event.key === "Home" || event.key === "End") {
			event.preventDefault();
			onResize(event.key === "Home" ? min : clamp(max));
		} else if (event.key === "Enter" && onCollapse) {
			event.preventDefault();
			onCollapse();
		}
	};

	return (
		<div
			data-slot="push-layout-edge"
			role="separator"
			aria-orientation="vertical"
			aria-label={label}
			aria-valuenow={width}
			aria-valuemin={min}
			aria-valuemax={Math.max(min, max)}
			tabIndex={0}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
			onLostPointerCapture={onPointerUp}
			onDoubleClick={() => onResize(clamp(defaultWidth))}
			onKeyDown={onKeyDown}
			data-resizing={resizing || undefined}
			className={cn(edgeVariants({ side }), className)}
			{...props}
		>
			<span
				aria-hidden
				className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-primary opacity-0 transition-opacity duration-(--motion-feedback) group-hover/edge:opacity-100 group-focus-visible/edge:opacity-100 group-data-[resizing]/edge:opacity-100"
			/>
			<span
				aria-hidden
				className="absolute top-1/2 left-1/2 h-7 w-1.5 -translate-1/2 rounded-full bg-primary opacity-0 transition-opacity duration-(--motion-feedback) group-hover/edge:opacity-100 group-focus-visible/edge:opacity-100 group-data-[resizing]/edge:opacity-0"
			/>
		</div>
	);
}

// An exiting panel keeps the props it last rendered with, so whether it leaves at once reaches it through the
// presence's custom
const gone = { opacity: 0, transition: { duration: 0 } };
const leave = (exit: TargetAndTransition) => ({
	exit: "leave",
	variants: {
		leave: (atOnce: boolean): TargetAndTransition => (atOnce ? gone : exit),
	},
});

type PushLayoutSideProps = {
	open: boolean;
	/** Panels that replace each other on the same side need distinct keys */
	presenceKey?: string;
	width: number;
	min?: number;
	max?: number;
	defaultWidth?: number;
	onResize(width: number): void;
	/** Dragged past its minimum, the panel hides; a header toggle should bring it back */
	onCollapse(): void;
	resizeLabel: string;
	/** Opens and closes without motion, for a panel that navigation shows or hides */
	atOnce?: boolean;
	className?: string;
	children?: React.ReactNode;
};

/**
 * A panel on the left that pushes the content, scrolls on its own and resizes
 * from its edge. It grows its width so the content's edge glides aside, and its
 * own content fades in after; closing reverses it. Under reduced motion it only
 * fades.
 */
function PushLayoutSide({
	open,
	presenceKey = "side",
	width,
	min = panelSize.side.min,
	max = panelSize.side.max,
	defaultWidth = panelSize.side.initial,
	onResize,
	onCollapse,
	resizeLabel,
	atOnce = false,
	className,
	children,
}: PushLayoutSideProps) {
	const { reduced } = useMotionPreference();
	// Once grown, the width follows a resize at once
	const [grown, setGrown] = React.useState(false);
	if (!open && grown) setGrown(false);
	if (open && atOnce && !grown) setGrown(true);
	const glideTiming = { duration: slot.glide, ease: ease.drawer };
	// Clipped to its box while the width moves; once grown, the resize edge may overhang by its 4 px
	const clipped = "inset(0px 0px 0px 0px)";
	const overhang = "inset(0px -4px 0px 0px)";
	const presence = reduced
		? sidePresence
		: {
				initial: { width: 0, clipPath: clipped },
				animate: {
					width,
					clipPath: grown ? overhang : clipped,
					transition: grown ? { duration: 0 } : glideTiming,
				},
				exit: {
					width: 0,
					clipPath: clipped,
					transition: { ...glideTiming, clipPath: { duration: 0 } },
				},
				onAnimationComplete: () => setGrown(open),
			};
	return (
		<AnimatePresence
			mode={reduced ? "popLayout" : "sync"}
			initial={false}
			custom={atOnce}
		>
			{open && (
				<motion.div
					key={presenceKey}
					data-slot="push-layout-side"
					{...presence}
					{...(atOnce && { initial: false })}
					{...leave(presence.exit)}
					className="relative flex shrink-0"
					style={reduced ? { width } : undefined}
				>
					{/* Pinned to the panel's left edge at full width, so the growing edge uncovers it instead of squeezing it */}
					<motion.div
						className={cn(
							"bg-secondary flex h-full shrink-0 flex-col overflow-y-auto overscroll-contain border-r",
							className
						)}
						style={{ width }}
						initial={atOnce || reduced ? false : { opacity: 0 }}
						animate={{
							opacity: 1,
							transition: {
								delay: slot.glide * 0.35,
								duration: slot.glide * 0.65,
							},
						}}
						{...leave({
							opacity: 0,
							transition: { duration: slot.glide * 0.4 },
						})}
					>
						{children}
					</motion.div>
					<PushLayoutEdge
						side="left"
						width={width}
						min={min}
						max={max}
						defaultWidth={defaultWidth}
						onResize={onResize}
						onCollapse={onCollapse}
						label={resizeLabel}
					/>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

const slotVariants = cva("flex h-full shrink-0 flex-col", {
	variants: {
		takeover: {
			true: "absolute inset-0 z-20",
			false: "relative",
		},
		ground: {
			card: "",
			secondary: "",
		},
	},
	compoundVariants: [
		{ takeover: true, ground: "card", className: "bg-card" },
		{ takeover: true, ground: "secondary", className: "bg-secondary" },
	],
	defaultVariants: { takeover: false, ground: "secondary" },
});

type PushLayoutSlotProps = {
	open: boolean;
	/** A different key swaps the slot's content with an exit and an entrance */
	presenceKey?: string;
	/** The width the content and the slot share */
	room: number;
	width: number;
	size?: PanelSize;
	/** The content keeps at least this width; below it the slot takes over the column */
	contentMin?: number;
	onResize(width: number): void;
	/** Dragged past its minimum, the slot closes */
	onCollapse(): void;
	resizeLabel: string;
	/** The ground shown when the slot takes over the whole column */
	ground?: "card" | "secondary";
	/**
	 * Opens by growing its width, so the content's edge glides aside, and
	 * closes the same way; the slot's own content stays put and fades. Off,
	 * it enters from 24 px and the content reflows at once.
	 */
	glide?: boolean;
	/**
	 * Opens and closes without motion, for a slot that navigation opens or
	 * closes: the page arrives with the slot already in place, or takes the full
	 * width at once, instead of its edge gliding
	 */
	atOnce?: boolean;
	className?: string;
	children?: React.ReactNode;
};

/**
 * The panel slot on the right that drawers, forms and side conversations
 * share. It grows its width so the content's edge glides aside, and its own
 * content fades in; closing reverses it. With too little room to push, it
 * takes over the column.
 */
const focusable =
	'button:not([disabled]), [href], input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])';

function PushLayoutSlot({
	open,
	presenceKey = "slot",
	room,
	width,
	size = panelSize.slot,
	contentMin,
	onResize,
	onCollapse,
	resizeLabel,
	ground,
	glide = true,
	atOnce = false,
	className,
	children,
}: PushLayoutSlotProps) {
	const { reduced } = useMotionPreference();
	const layout = slotLayout(room, width, size, contentMin);
	// Taking over, the slot covers the column: what it covers leaves the tab order and the accessibility tree, focus
	// moves in, and closing hands it back to whatever opened the slot
	const node = React.useRef<HTMLDivElement>(null);
	const takesOver = open && layout.takeover;
	React.useEffect(() => {
		const element = node.current;
		if (!takesOver || !element?.parentElement) return;
		const opener =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		const parent = element.parentElement;
		const covered = new Set<HTMLElement>();
		// A page that replaces the covered one after navigation arrives as a new sibling, so it is covered as it appears
		const cover = () => {
			for (const child of parent.children)
				if (child !== element && child instanceof HTMLElement && !child.inert) {
					child.inert = true;
					covered.add(child);
				}
		};
		cover();
		const observer = new MutationObserver(cover);
		observer.observe(parent, { childList: true });
		if (!element.contains(document.activeElement))
			element
				.querySelector<HTMLElement>(focusable)
				?.focus({ preventScroll: true });
		return () => {
			observer.disconnect();
			for (const child of covered) child.inert = false;
			// Only when focus is still in the slot, or lost with it, so a click elsewhere keeps its target
			const lost =
				document.activeElement === document.body ||
				element.contains(document.activeElement);
			if (opener?.isConnected && lost) opener.focus({ preventScroll: true });
		};
	}, [takesOver]);
	// A closing slot keeps the motion it opened with, whatever its last props say
	const [openGlide, setOpenGlide] = React.useState(glide);
	if (open && openGlide !== glide) setOpenGlide(glide);
	const glides = (open ? glide : openGlide) && !layout.takeover && !reduced;
	// Once grown, the width follows a resize at once
	const [grown, setGrown] = React.useState(false);
	if (!open && grown) setGrown(false);
	// Arriving at once, it is grown from the first frame
	if (open && atOnce && !grown) setGrown(true);
	const glideTiming = { duration: slot.glide, ease: ease.drawer };
	// Clipped to its box while the width moves; once grown, the resize edge may overhang by its 4 px
	const clipped = "inset(0px 0px 0px 0px)";
	const overhang = "inset(0px 0px 0px -4px)";
	const presence = glides
		? {
				initial: { width: 0, clipPath: clipped },
				animate: {
					width: layout.width,
					clipPath: grown ? overhang : clipped,
					transition: grown ? { duration: 0 } : glideTiming,
				},
				exit: {
					width: 0,
					clipPath: clipped,
					transition: { ...glideTiming, clipPath: { duration: 0 } },
				},
				onAnimationComplete: () => setGrown(open),
			}
		: layout.takeover
			? // Covering the column, it is a place you go to, not a panel arriving from the side: it fades in place
				sidePresence
			: slotPresence(reduced);
	const content = glides ? (
		// Pinned to the slot's right edge, so the growing edge uncovers it instead of carrying it
		<motion.div
			className="flex min-h-0 flex-1 shrink-0 flex-col self-end"
			style={{ width: layout.width }}
			initial={atOnce ? false : { opacity: 0 }}
			animate={{
				opacity: 1,
				transition: { delay: slot.glide * 0.35, duration: slot.glide * 0.65 },
			}}
			{...leave({ opacity: 0, transition: { duration: slot.glide * 0.4 } })}
		>
			{children}
		</motion.div>
	) : (
		children
	);
	return (
		<AnimatePresence
			mode={glides ? "sync" : "popLayout"}
			initial={false}
			custom={atOnce}
		>
			{open && (
				<motion.div
					key={presenceKey}
					ref={node}
					data-slot="push-layout-slot"
					data-takeover={layout.takeover || undefined}
					data-glide={glides || undefined}
					data-width={layout.takeover ? undefined : layout.width}
					{...presence}
					{...(atOnce && { initial: false })}
					{...leave(presence.exit)}
					className={cn(
						slotVariants({ takeover: layout.takeover, ground }),
						className
					)}
					// Taking over, the slot fills the column; "auto" clears the width a glide left inline
					style={
						layout.takeover
							? { width: "auto" }
							: glides
								? undefined
								: { width: layout.width }
					}
				>
					{!layout.takeover && (
						<PushLayoutEdge
							side="right"
							width={layout.width}
							min={size.min}
							max={layout.max}
							defaultWidth={size.initial}
							onResize={onResize}
							onCollapse={onCollapse}
							label={resizeLabel}
						/>
					)}
					{content}
				</motion.div>
			)}
		</AnimatePresence>
	);
}

export {
	PushLayout,
	PushLayoutContent,
	PushLayoutEdge,
	PushLayoutSide,
	PushLayoutSlot,
};
export type { PushLayoutEdgeProps, PushLayoutSideProps, PushLayoutSlotProps };
