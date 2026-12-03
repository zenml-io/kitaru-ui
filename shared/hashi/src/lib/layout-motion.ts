/**
 * Push-layout motion, copied from the Kaizen prototype's panel slot, side
 * panel, resize edge and canvas glide. Panels push content aside, never
 * overlay it: the content takes the released or claimed width at once, and
 * only the panel's own opacity and offset animate. Width animates only in a
 * slot that glides. The module has no motion runtime: the presence presets are plain data for
 * `motion/react`, and the canvas glide runs on requestAnimationFrame.
 */
import { useLayoutEffect, useRef, useState } from "react";

import { canvas, dur, ease, quinticOut, slot } from "./motion";

/** A panel's width range, in px. */
export type PanelSize = {
	readonly initial: number;
	readonly min: number;
	readonly max: number;
};

/** The prototype's panel sizes, in px. Drawers, Ask and forms share `slot`. */
export const panelSize = {
	slot: { initial: 440, min: 360, max: 720 },
	side: { initial: 240, min: 200, max: 360 },
	nav: { initial: 248, min: 200, max: 360 },
} as const satisfies Record<string, PanelSize>;

/** Content keeps at least this width beside a panel, in px. */
export const contentMin = 400;

/** The resize edge: arrow keys move it `keyStep` px (Shift × `shiftFactor`); a drag `collapseSlack` px past the minimum hides the panel. */
export const resizeEdge = {
	keyStep: 16,
	shiftFactor: 4,
	collapseSlack: 40,
} as const;

/** Rounds a requested panel width into [min, max]; a max below min yields min. */
export function clampPanelWidth(next: number, min: number, max: number) {
	return Math.round(Math.min(Math.max(next, min), Math.max(min, max)));
}

/**
 * Where a slot that pushes content sits in `room`, the width it shares with
 * the content: its shown width, its largest width, and whether it takes over
 * the whole column because pushing would leave the content under
 * `contentMin` (a phone). The page keeps the larger half: a slot widened on a
 * big screen gives way as the window narrows, down to its own minimum.
 */
export function slotLayout(
	room: number,
	width: number,
	size: PanelSize = panelSize.slot,
	min: number = contentMin
) {
	const max = Math.min(
		size.max,
		room - min,
		Math.max(size.min, Math.floor(room / 2))
	);
	const takeover = max < size.min;
	return {
		width: Math.max(size.min, Math.min(width, max)),
		max,
		takeover,
	};
}

/**
 * `motion/react` presence props of a slot on the right: it enters from
 * `slot.offset` px with a fade and leaves the same way, faster. Under reduced
 * motion the offset jumps and only the fade plays, as a `reducedMotion="user"`
 * config would do it.
 */
export function slotPresence(reduced: boolean) {
	const timing = (duration: number) =>
		reduced
			? { duration, ease: ease.settle, x: { duration: 0 } }
			: { duration, ease: ease.settle };
	return {
		initial: { opacity: 0, x: slot.offset },
		animate: { opacity: 1, x: 0, transition: timing(slot.enter) },
		exit: { opacity: 0, x: slot.offset, transition: timing(slot.exit) },
	} as const;
}

/**
 * `motion/react` presence props of a side panel on the left: opacity only,
 * because its width reflows at once and a slide would read as the panel
 * drifting into place. Reduced motion keeps the fade.
 */
export const sidePresence = {
	initial: { opacity: 0 },
	animate: {
		opacity: 1,
		transition: { duration: dur.enter, ease: ease.settle },
	},
	exit: {
		opacity: 0,
		transition: { duration: dur.enter * dur.exitFactor, ease: ease.settle },
	},
} as const;

/** A box in px. */
export type Box = { x: number; y: number; width: number; height: number };

/**
 * The inverse transform that puts an element measured at `last` back at
 * `first`, for a caller that animates a layout change itself (FLIP). The
 * push-layout parts never apply one: the prototype reflows at once.
 */
export function flipDelta(first: Box, last: Box) {
	return {
		x: first.x - last.x,
		y: first.y - last.y,
		scaleX: last.width ? first.width / last.width : 1,
		scaleY: last.height ? first.height / last.height : 1,
	};
}

/** A canvas viewport: pan in px and zoom. */
export type Viewport = { x: number; y: number; zoom: number };

/** Space a canvas keeps clear of its toolbar on top and its zoom control below, in px. */
export const canvasInset = { top: 56, bottom: 48 } as const;

/**
 * The viewport that keeps a selected node in view on a canvas of `size`:
 * centered horizontally, and centered vertically only when the node is cut
 * off above or below. Zoom stays. Null when the viewport already holds it.
 * `node` is in canvas coordinates.
 */
export function keepVisible(
	node: Box,
	viewport: Viewport,
	size: { width: number; height: number },
	inset: { top: number; bottom: number } = canvasInset
): Viewport | null {
	const { zoom } = viewport;
	const centerX = node.x + node.width / 2;
	const top = node.y * zoom + viewport.y;
	const fits =
		top >= inset.top && top + node.height * zoom <= size.height - inset.bottom;
	const centerY = fits
		? (size.height / 2 - viewport.y) / zoom
		: node.y + node.height / 2;
	const x = size.width / 2 - centerX * zoom;
	if (Math.abs(x - viewport.x) < 1 && fits) return null;
	return { x, y: size.height / 2 - centerY * zoom, zoom };
}

/**
 * Glides a viewport to `to` over `canvas.glideMs` on the quintic out curve,
 * interpolating linearly so it never zooms out and back in on the way. The
 * slot's own ease lands the pan with the panel. Returns a cancel function;
 * a new glide starts from wherever the last one was cancelled.
 */
export function glideViewport(
	from: Viewport,
	to: Viewport,
	onUpdate: (viewport: Viewport) => void,
	duration: number = canvas.glideMs
) {
	let frame = 0;
	let start: number | null = null;
	const step = (now: number) => {
		start ??= now;
		const t = duration > 0 ? Math.min(1, (now - start) / duration) : 1;
		const k = quinticOut(t);
		onUpdate({
			x: from.x + (to.x - from.x) * k,
			y: from.y + (to.y - from.y) * k,
			zoom: from.zoom + (to.zoom - from.zoom) * k,
		});
		if (t < 1) frame = requestAnimationFrame(step);
	};
	frame = requestAnimationFrame(step);
	return () => cancelAnimationFrame(frame);
}

/** The element's content width, kept current by a ResizeObserver. */
export function useElementWidth<T extends HTMLElement>() {
	const ref = useRef<T>(null);
	const [width, setWidth] = useState(0);
	useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;
		setWidth(element.clientWidth);
		const observer = new ResizeObserver(
			([entry]) => entry && setWidth(entry.contentRect.width)
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	return [ref, width] as const;
}
