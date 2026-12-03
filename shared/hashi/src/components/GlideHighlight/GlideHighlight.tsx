import * as React from "react";

import { cn } from "@zenml/hashi/lib/utils";

type Box = { top: number; height: number };

/** Same position, so React can bail out instead of re-rendering on every measure */
function sameBox(a: Box | null, b: Box | null): boolean {
	return (
		a === b ||
		(a !== null && b !== null && a.top === b.top && a.height === b.height)
	);
}

export type GlideHighlightProps = React.ComponentProps<"div"> & {
	/** Classes for the highlight layer, for example its inset, radius or fill.
	 * The layer carries `data-resting` while it sits on the active row, for a
	 * fill that differs from hover (a settings nav's current page). */
	highlightClassName?: string;
	/** Which descendants are rows */
	rowSelector?: string;
	/** Which row holds the highlight when the pointer isn't on one: the
	 * current chat, or the item a menu's keyboard focus is on */
	activeSelector?: string;
};

// Attributes that mark a row active in the lists that use the highlight: our
// own, Base UI's menus and selects, cmdk's lists, and nav links
const activeAttributes = [
	"data-active",
	"data-highlighted",
	"data-selected",
	"aria-current",
];

/** The row's box in the container's content coordinates. Offsets ignore a
 * popup's zoom-in transform and the container's scroll, which client rects
 * would both bake in. */
function boxOf(row: HTMLElement, container: HTMLElement): Box | null {
	let top = 0;
	let node: Element | null = row;
	while (node instanceof HTMLElement && node !== container) {
		top += node.offsetTop;
		node = node.offsetParent;
	}
	return node === container ? { top, height: row.offsetHeight } : null;
}

/**
 * One highlight layer that glides between rows instead of each row painting
 * its own hover. Rows match `rowSelector` (`data-glide-row` by default); the
 * row matching `activeSelector` keeps the highlight when the pointer leaves,
 * so keyboard navigation and hover share the same pill. The layer moves its
 * top and height over `dur.glide` on `ease.glide`, as the prototype's does,
 * appears in place rather than sliding in from the top, and jumps under
 * reduced motion.
 */
export function GlideHighlight({
	className,
	highlightClassName,
	rowSelector = "[data-glide-row]",
	activeSelector = "[data-active]",
	children,
	onMouseOver,
	onMouseLeave,
	ref: forwardedRef,
	...props
}: GlideHighlightProps) {
	const ref = React.useRef<HTMLDivElement>(null);
	// The highlight measures this element, so a caller's ref has to share it rather than replace it
	const setRef = React.useCallback(
		(node: HTMLDivElement | null) => {
			ref.current = node;
			if (typeof forwardedRef === "function") forwardedRef(node);
			else if (forwardedRef) forwardedRef.current = node;
		},
		[forwardedRef]
	);
	const [box, setBox] = React.useState<Box | null>(null);
	const boxRef = React.useRef<Box | null>(null);
	// Where the layer last sat, so it fades out there instead of at the top
	const lastBox = React.useRef<Box | null>(null);
	const [resting, setResting] = React.useState(false);
	// The first box after none appears in place; later ones glide
	const [arriving, setArriving] = React.useState(true);
	const hovering = React.useRef(false);

	const moveTo = (row: Element | null, onActive: boolean) => {
		const container = ref.current;
		const next =
			container && row instanceof HTMLElement ? boxOf(row, container) : null;
		const previous = boxRef.current;
		if (!sameBox(previous, next)) {
			boxRef.current = next;
			if (next) lastBox.current = next;
			setArriving(previous === null);
			setBox(next);
		}
		setResting(onActive && next !== null);
	};
	const activeRow = () =>
		ref.current?.querySelector(`:is(${rowSelector}):is(${activeSelector})`) ??
		null;
	const rowOf = (target: EventTarget | null) =>
		target instanceof Element ? target.closest(rowSelector) : null;

	// Follow the active row whenever the list re-renders
	React.useLayoutEffect(() => {
		if (!hovering.current) moveTo(activeRow(), true);
	});

	// Menus and cmdk lists move their active row without re-rendering this
	// container, so watch the attributes; a keyboard move wins over the pointer
	React.useEffect(() => {
		const container = ref.current;
		if (!container) return;
		const observer = new MutationObserver(() => {
			const row = activeRow();
			if (row || !hovering.current) moveTo(row, true);
		});
		observer.observe(container, {
			subtree: true,
			attributeFilter: activeAttributes,
		});
		return () => observer.disconnect();
		// The selectors are fixed per list
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<div
			ref={setRef}
			data-slot="glide-highlight"
			onMouseOver={(event) => {
				onMouseOver?.(event);
				const row = rowOf(event.target);
				if (row && !row.matches("[data-disabled], :disabled")) {
					hovering.current = true;
					moveTo(row, row === activeRow());
				}
			}}
			onMouseLeave={(event) => {
				onMouseLeave?.(event);
				hovering.current = false;
				moveTo(activeRow(), true);
			}}
			className={cn("relative", className)}
			{...props}
		>
			<span
				aria-hidden
				data-slot="glide-highlight-layer"
				data-resting={resting || undefined}
				className={cn(
					"bg-accent ease-glide pointer-events-none absolute inset-x-1 rounded-sm duration-(--motion-glide) motion-reduce:transition-none",
					arriving
						? "transition-[opacity,background-color]"
						: "transition-[top,height,opacity,background-color]",
					highlightClassName
				)}
				style={{
					top: (box ?? lastBox.current)?.top ?? 0,
					height: (box ?? lastBox.current)?.height ?? 0,
					opacity: box ? 1 : 0,
				}}
			/>
			{children}
		</div>
	);
}
