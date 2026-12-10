import { useLayoutEffect, useRef, useState } from "react";

/**
 * How many of a cell's chips fit on one line at their natural width, leaving
 * room for the trailing +N. `measureRef` goes on a hidden copy holding every
 * chip and then a +N; `gap` is the px between chips. One chip always shows.
 */
export function useFitCount(
	signature: string,
	count: number,
	enabled = true,
	gap = 4
) {
	const rootRef = useRef<HTMLElement>(null);
	const measureRef = useRef<HTMLElement>(null);
	const [fitCount, setFitCount] = useState(count);

	useLayoutEffect(() => {
		const root = rootRef.current;
		const measure = measureRef.current;
		if (!enabled || !root || !measure) return;
		const update = () => {
			const widths = Array.from(
				measure.children,
				(child) => (child as HTMLElement).offsetWidth
			);
			const more = widths.pop() ?? 0;
			const available = root.clientWidth;
			const all = widths.reduce((sum, width) => sum + width, 0);
			const gaps = gap * Math.max(0, widths.length - 1);
			// +N only takes room once something has to fold into it
			const room = all + gaps <= available ? available : available - gap - more;
			let used = 0;
			let fit = 0;
			for (const [index, width] of widths.entries()) {
				const next = used + (index > 0 ? gap : 0) + width;
				if (next > room) break;
				used = next;
				fit = index + 1;
			}
			setFitCount(Math.max(1, fit));
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(root);
		return () => observer.disconnect();
	}, [signature, count, enabled, gap]);

	return { rootRef, measureRef, fitCount };
}
