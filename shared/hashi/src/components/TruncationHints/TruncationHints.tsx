"use client";

import * as React from "react";

import {
	TOOLTIP_DELAY,
	Tooltip,
	TooltipContent,
} from "../../primitives/tooltip/tooltip";
import { ROW_LINK_SELECTOR } from "../../lib/row-link";

/** Keys that scroll the page or a list, so a hint over moving text closes */
const SCROLL_KEYS = new Set([
	"PageDown",
	"PageUp",
	"Home",
	"End",
	" ",
	"ArrowDown",
	"ArrowUp",
]);

/** Whether an ellipsis or a line clamp is cutting this element's text. Overflow is measured first, so the common
 * case of text that fits never reads computed style. */
function isClipped(node: Element): node is HTMLElement {
	if (!(node instanceof HTMLElement)) return false;
	const wide = node.scrollWidth > node.clientWidth + 1;
	const tall = node.scrollHeight > node.clientHeight + 1;
	if (!wide && !tall) return false;
	const style = getComputedStyle(node);
	const ellipsis = wide && style.textOverflow === "ellipsis";
	const clamp =
		tall && style.webkitLineClamp !== "none" && style.webkitLineClamp !== "";
	return (ellipsis || clamp) && !!node.textContent?.trim();
}

/** A control with its own tooltip already names itself, wherever in its subtree the pointer is */
const hasTooltip = (node: Element) =>
	node.closest("[data-tooltip-trigger]") !== null;

/** A table row's press cover: a DataTable row link, or anything marked `data-row-cover` */
const isRowCover = (node: Element) =>
	node.matches(`[data-row-cover], ${ROW_LINK_SELECTOR}`);

/** The clipped element at this node or above it */
function clippedFrom(start: Element): HTMLElement | null {
	for (
		let node: Element | null = start;
		node && node !== document.body;
		node = node.parentElement
	) {
		if (isClipped(node)) return node;
	}
	return null;
}

const contains = (element: Element, x: number, y: number) => {
	const box = element.getBoundingClientRect();
	return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
};

/**
 * The clipped text under the pointer, on the foremost surface only, so text behind a menu or dialog never counts.
 * A table row's press cover sits over cells that take no pointer events, so under a cover its own row is searched.
 */
function clippedAt(top: Element, x: number, y: number): HTMLElement | null {
	if (top.closest("[data-slot=truncation-hint]") || hasTooltip(top))
		return null;
	const found = clippedFrom(top);
	if (found) return found;
	if (!isRowCover(top)) return null;
	const row = top.closest("tr, [role=row]");
	if (!row) return null;
	for (const element of row.querySelectorAll("*")) {
		if (
			element === top ||
			!contains(element, x, y) ||
			!isClipped(element) ||
			hasTooltip(element)
		)
			continue;
		return element;
	}
	return null;
}

/** The first clipped text in `scope` that no tooltip of its own already names */
function firstClipped(scope: Element): HTMLElement | null {
	for (const element of scope.querySelectorAll("*"))
		if (isClipped(element) && !hasTooltip(element)) return element;
	return null;
}

/**
 * The clipped text a focused control holds, for keyboard users. A row's press cover is empty and its cells are its
 * siblings, so a focused cover reads its own row.
 */
function clippedWithin(target: Element): HTMLElement | null {
	if (hasTooltip(target)) return null;
	if (isClipped(target)) return target;
	if (isRowCover(target)) {
		const row = target.closest("tr, [role=row]");
		return row ? firstClipped(row) : null;
	}
	return firstClipped(target);
}

/**
 * Shows the whole text of anything cut short by an ellipsis or a line clamp, in the house tooltip, while the pointer
 * rests on it or a control holding it has keyboard focus. Mount once near the root; it listens on the document, so no
 * truncated text needs wrapping. Text inside an element that already has a tooltip is left to that tooltip.
 */
function TruncationHints({ maxWidth = 320 }: { maxWidth?: number }) {
	const [shown, setShown] = React.useState<{
		element: HTMLElement;
		text: string;
	} | null>(null);

	React.useEffect(() => {
		let timer: ReturnType<typeof setTimeout> | undefined;
		let frame = 0;
		let current: HTMLElement | null = null;
		// Scrolling moves text away from a resting pointer, but focusing a row scrolls it into view itself: a focus hint
		// ignores scroll events until the user scrolls on purpose, with the wheel, a finger, or a scroll key
		let byFocus = false;
		// The foremost element last hit-tested; the pointer moving within it changes nothing
		let lastTop: Element | null = null;
		const hide = () => {
			clearTimeout(timer);
			current = null;
			setShown(null);
		};
		const show = (element: HTMLElement | null, focused = false) => {
			if (element === current) return;
			hide();
			byFocus = focused;
			if (!element) return;
			current = element;
			timer = setTimeout(
				() => setShown({ element, text: element.textContent?.trim() ?? "" }),
				TOOLTIP_DELAY
			);
		};
		const move = (event: PointerEvent) => {
			if (event.pointerType === "touch") return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const top = document.elementFromPoint(event.clientX, event.clientY);
				// Under a row's press cover the cell beneath the pointer can change while the cover stays the same
				if (!top || (top === lastTop && !isRowCover(top))) return;
				lastTop = top;
				show(clippedAt(top, event.clientX, event.clientY));
			});
		};
		const leave = () => {
			lastTop = null;
			hide();
		};
		const focus = (event: FocusEvent) => {
			if (
				!(event.target instanceof Element) ||
				!event.target.matches(":focus-visible")
			)
				return;
			show(clippedWithin(event.target), true);
		};
		const blur = () => hide();
		const key = (event: KeyboardEvent) => {
			if (event.key === "Escape" || SCROLL_KEYS.has(event.key)) hide();
		};
		const reset = () => {
			lastTop = null;
			hide();
		};
		const scroll = () => {
			if (!byFocus) reset();
		};
		const userScroll = () => {
			byFocus = false;
			reset();
		};
		document.addEventListener("pointermove", move);
		document.documentElement.addEventListener("pointerleave", leave);
		document.addEventListener("focusin", focus);
		document.addEventListener("focusout", blur);
		document.addEventListener("pointerdown", reset, true);
		document.addEventListener("keydown", key, true);
		document.addEventListener("scroll", scroll, true);
		document.addEventListener("wheel", userScroll, {
			capture: true,
			passive: true,
		});
		document.addEventListener("touchmove", userScroll, {
			capture: true,
			passive: true,
		});
		return () => {
			hide();
			cancelAnimationFrame(frame);
			document.removeEventListener("pointermove", move);
			document.documentElement.removeEventListener("pointerleave", leave);
			document.removeEventListener("focusin", focus);
			document.removeEventListener("focusout", blur);
			document.removeEventListener("pointerdown", reset, true);
			document.removeEventListener("keydown", key, true);
			document.removeEventListener("scroll", scroll, true);
			document.removeEventListener("wheel", userScroll, true);
			document.removeEventListener("touchmove", userScroll, true);
		};
	}, []);

	return (
		<Tooltip open={shown !== null}>
			{shown && (
				<TooltipContent
					data-slot="truncation-hint"
					anchor={shown.element}
					sideOffset={6}
					collisionPadding={8}
					className="min-h-7 break-words"
					style={{ maxWidth }}
				>
					<span>{shown.text}</span>
				</TooltipContent>
			)}
		</Tooltip>
	);
}

export { TruncationHints };
