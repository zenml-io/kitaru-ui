import * as React from "react";
import {
	AnimatePresence,
	MotionConfig,
	MotionConfigContext,
	motion,
} from "motion/react";

import { dur, ease, slot } from "@zenml/hashi/lib/motion";

/**
 * Enter and exit timings, copied from the prototype. Each preset animates only
 * opacity and an x offset; the width the content takes commits at once.
 * - `slot`: a side slot that pushes content enters from 24 px right and fades
 *   in over 180 ms, and leaves the same way in 140 ms.
 * - `side`: a left panel fades in over 300 ms and out at 70% of that, without
 *   sliding: its width reflows at once, so a slide would read as drift.
 */
export const presencePresets = {
	slot: {
		initial: { opacity: 0, x: slot.offset },
		animate: {
			opacity: 1,
			x: 0,
			transition: { duration: slot.enter, ease: ease.settle },
		},
		exit: {
			opacity: 0,
			x: slot.offset,
			transition: { duration: slot.exit, ease: ease.settle },
		},
	},
	side: {
		initial: { opacity: 0 },
		animate: {
			opacity: 1,
			transition: { duration: dur.enter, ease: ease.settle },
		},
		exit: {
			opacity: 0,
			transition: { duration: dur.enter * dur.exitFactor, ease: ease.settle },
		},
	},
} as const;

export type PresencePreset = keyof typeof presencePresets;

export type MotionPresenceProps = Omit<
	React.ComponentProps<"div">,
	| "onAnimationStart"
	| "onAnimationEnd"
	| "onAnimationIteration"
	| "onDrag"
	| "onDragStart"
	| "onDragEnd"
> & {
	/** Whether the content is mounted; turning it off plays the exit, then removes it */
	show: boolean;
	preset: PresencePreset;
	/** Identity of the content; a new key exits the old content and enters the new */
	presenceKey?: React.Key;
	/**
	 * `popLayout` (default) lifts exiting content out of the flow at once, so
	 * the content beside it takes the released width while it fades away.
	 */
	mode?: "popLayout" | "sync" | "wait";
	/**
	 * Play the entrance on the first mount too. Off by default: content that is
	 * open when the view loads renders settled.
	 */
	initial?: boolean;
	onExitComplete?: () => void;
};

/**
 * Mounts and unmounts its content with a preset entrance and exit. Under
 * reduced motion the x offset jumps and the opacity keeps its timing, as in
 * the prototype; a surrounding MotionConfig that asks for "always" still wins.
 */
export function MotionPresence({
	show,
	preset,
	presenceKey = preset,
	mode = "popLayout",
	initial = false,
	onExitComplete,
	children,
	...props
}: MotionPresenceProps) {
	const { reducedMotion } = React.useContext(MotionConfigContext);
	const variants = presencePresets[preset];
	return (
		<MotionConfig
			reducedMotion={reducedMotion === "always" ? "always" : "user"}
		>
			<AnimatePresence
				mode={mode}
				initial={initial}
				onExitComplete={onExitComplete}
			>
				{show && (
					<motion.div
						key={presenceKey}
						data-slot="motion-presence"
						data-preset={preset}
						initial={variants.initial}
						animate={variants.animate}
						exit={variants.exit}
						{...props}
					>
						{children}
					</motion.div>
				)}
			</AnimatePresence>
		</MotionConfig>
	);
}
