import { useCallback, useEffect, useRef, useState } from "react";

/**
 * `more` is true while a horizontally scrolling element has more to its right,
 * and `before` while it has more to its left, so the caller can fade those
 * edges. Rechecks on scroll and when the element resizes.
 */
export function useScrollCue<T extends HTMLElement>() {
	const ref = useRef<T>(null);
	const [more, setMore] = useState(false);
	const [before, setBefore] = useState(false);
	const check = useCallback(() => {
		const element = ref.current;
		if (!element) return;
		setMore(element.scrollWidth - element.clientWidth - element.scrollLeft > 1);
		setBefore(element.scrollLeft > 1);
	}, []);
	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		check();
		const observer = new ResizeObserver(check);
		observer.observe(element);
		element.addEventListener("scroll", check, { passive: true });
		return () => {
			observer.disconnect();
			element.removeEventListener("scroll", check);
		};
	}, [check]);
	return { ref, more, before, check };
}
