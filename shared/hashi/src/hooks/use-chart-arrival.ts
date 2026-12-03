import { useLayoutEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "./use-motion-preference";

/**
 * Plays a chart's entrance once, when it is first seen. `live` turns true
 * before the first paint for a chart already on screen and when it scrolls
 * into view otherwise; pass it to the chart's `MotionArrivalMark`s. Under
 * reduced motion it stays false and the chart renders settled.
 */
export function useChartArrival<T extends Element = HTMLElement>() {
	const ref = useRef<T>(null);
	const [live, setLive] = useState(false);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element || prefersReducedMotion()) return;
		const rect = element.getBoundingClientRect();
		if (rect.top < window.innerHeight && rect.bottom > 0) {
			setLive(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				setLive(true);
				observer.disconnect();
			},
			{ threshold: 0.2 }
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	return { ref, live };
}
