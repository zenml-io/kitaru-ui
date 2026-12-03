import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";

import { chartDelay } from "../../lib/motion";

/**
 * How the children of an arrival enter. Each keeps the prototype's own table:
 * - `arrive`: a live entry's blocks settle in (rise 6 px out of a 4 px blur,
 *   420 ms) 70 ms apart, holding from the sixth block. `after` holds the whole
 *   entry back; a child with `data-hold` stays still.
 * - `cascade`: rows that mount when a list or fold opens rise in (280 ms)
 *   30 ms apart, holding from the ninth row.
 * - `settle`: an answer that arrives whole settles in block by block, 70 ms
 *   apart, holding from the thirteenth block.
 * - `stagger`: only spaces children that animate on their own, 30 ms apart,
 *   holding from the thirteenth.
 * - `stream`: words marked `data-word` blur in (300 ms) as they mount while
 *   `streaming` is set, with a caret after the last one.
 */
export type MotionArrivalPreset =
	| "arrive"
	| "cascade"
	| "settle"
	| "stagger"
	| "stream";

/**
 * Plays an entrance on its direct children when they arrive live. Loaded
 * content (`live` false, the default) renders still, so history never slides
 * in. The entrance is pure CSS keyed off data attributes: it plays once on
 * mount, needs no timers and loads no motion runtime, and under reduced motion
 * the content snaps to its end state. Remount with a new key to replay it.
 */
function MotionArrival({
	preset = "arrive",
	live = false,
	streaming = false,
	after,
	render,
	style,
	...props
}: React.ComponentProps<"div"> & {
	preset?: MotionArrivalPreset;
	/** Arrived during this visit; false renders settled */
	live?: boolean;
	/** The `stream` preset's text is still arriving */
	streaming?: boolean;
	/** Milliseconds the whole arrival waits before its first block (`arrive`) */
	after?: number;
	render?: useRender.ComponentProps<"div">["render"];
}) {
	const defaultProps = {
		"data-slot": "motion-arrival",
		"data-arrival": preset,
		"data-live": live ? "" : undefined,
		"data-streaming": streaming ? "" : undefined,
		style:
			after === undefined
				? style
				: ({
						...style,
						"--arrival-after": `${after}ms`,
					} as React.CSSProperties),
	} as React.ComponentProps<"div">;

	return useRender({
		render: render ?? <div />,
		props: mergeProps<"div">(defaultProps, props),
	});
}

export type MotionArrivalMarkKind = "grow" | "pop" | "draw-x" | "fade";

/**
 * A data mark (bar, dot, span) that plays once when its message arrives live:
 * `grow` rises from its base (520 ms), `pop` scales up from 0.4 (280 ms),
 * `draw-x` draws out from the left (700 ms), `fade` fades in (200 ms). `delay`
 * is the mark's own start, in milliseconds (see `chartArrivalDelay`).
 */
function MotionArrivalMark({
	kind,
	live = false,
	delay,
	render,
	style,
	...props
}: React.ComponentProps<"span"> & {
	kind: MotionArrivalMarkKind;
	live?: boolean;
	delay?: number;
	render?: useRender.ComponentProps<"span">["render"];
}) {
	const defaultProps = {
		"data-slot": "motion-arrival-mark",
		"data-arrival-mark": kind,
		"data-live": live ? "" : undefined,
		style:
			live && delay !== undefined
				? { ...style, animationDelay: `${delay}ms` }
				: style,
	} as React.ComponentProps<"span">;

	return useRender({
		render: render ?? <span />,
		props: mergeProps<"span">(defaultProps, props),
	});
}

/** Milliseconds before mark `index` of a chart starts when its message arrives live. */
function chartArrivalDelay(chart: keyof typeof chartDelay, index: number) {
	return chartDelay[chart].base + index * chartDelay[chart].step;
}

export { MotionArrival, MotionArrivalMark, chartArrivalDelay };
