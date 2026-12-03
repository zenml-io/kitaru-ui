import * as React from "react";
import {
	AnimatePresence,
	MotionConfig,
	MotionConfigContext,
	motion,
} from "motion/react";

import { dur, ease, relabel, spring } from "@zenml/hashi/lib/motion";
import { cn } from "@zenml/hashi/lib/utils";

/** The new label rises into place; the old one leaves upward at 70% of that time. */
const labelMotion = {
	initial: { opacity: 0, y: relabel.rise },
	animate: {
		opacity: 1,
		y: 0,
		transition: { duration: dur.feedback, ease: ease.settle },
	},
	exit: {
		opacity: 0,
		y: -relabel.rise,
		transition: { duration: dur.feedback * dur.exitFactor, ease: ease.settle },
	},
} as const;

export type MotionLabelProps = Omit<
	React.ComponentProps<"span">,
	| "children"
	| "onAnimationStart"
	| "onAnimationEnd"
	| "onAnimationIteration"
	| "onDrag"
	| "onDragStart"
	| "onDragEnd"
> & {
	/** The text shown; a new value plays the change */
	label: string;
};

/**
 * Text that changes in place, such as a status. The box resizes to the new
 * label on spring.snappy only when the label changes, so a reflow around it
 * never slides it on its own. The old label leaves upward while the new one
 * rises in, both on the settle curve. Assistive tech hears the new label once.
 * Under reduced motion the labels crossfade and the box resizes at once.
 * Style the box (a badge, a pill) through `className`.
 */
export function MotionLabel({
	label,
	className,
	style,
	...props
}: MotionLabelProps) {
	const { reducedMotion } = React.useContext(MotionConfigContext);
	return (
		<MotionConfig
			reducedMotion={reducedMotion === "always" ? "always" : "user"}
		>
			<motion.span
				data-slot="motion-label"
				role="status"
				aria-atomic
				layout
				layoutDependency={label}
				transition={spring.snappy}
				style={{ borderRadius: 999, ...style }}
				className={cn(
					"relative inline-flex items-center overflow-hidden whitespace-nowrap",
					className
				)}
				{...props}
			>
				<span className="sr-only">{label}</span>
				<AnimatePresence mode="popLayout" initial={false}>
					<motion.span
						key={label}
						aria-hidden
						data-slot="motion-label-text"
						layout="position"
						layoutDependency={label}
						{...labelMotion}
					>
						{label}
					</motion.span>
				</AnimatePresence>
			</motion.span>
		</MotionConfig>
	);
}
