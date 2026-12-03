import * as React from "react";
import {
	animate,
	cancelFrame,
	frame,
	LayoutGroup,
	motion,
	type AnimationPlaybackControls,
	type HTMLMotionProps,
	type Transition,
} from "motion/react";

import {
	prefersReducedMotion,
	useMotionPreference,
} from "@zenml/hashi/hooks/use-motion-preference";
import { readMorph } from "@zenml/hashi/lib/morph";
import { morph, reducedTransition, spring } from "@zenml/hashi/lib/motion";

/**
 * Grows the element from the box a control captured under `id` with
 * `captureMorph`, if that snapshot is still fresh: an explicit FLIP on
 * `spring.settle` from the control's position, size and background to the
 * element's own. The children fade in late, so the scale never shows
 * stretched text. With no fresh snapshot, an empty box or no `id` the element
 * simply appears, which keeps loaded history still. Under reduced motion the
 * element crossfades in over `dur.reduced` instead.
 *
 * The morph starts in the next frame's read step, so its clock starts at that
 * frame and it is already at the control's box when the frame paints. Started
 * from the effect, Motion's clock would start at the effect and move to the
 * first frame only when rendering takes over 40 ms: a light screen would open
 * the morph partway through, while a heavy one like the chat opens it at its
 * first frame. Keyframes are explicit, so nothing waits on a read.
 */
export function useMorphIn<T extends HTMLElement>(id: string | undefined) {
	const ref = React.useRef<T>(null);
	React.useLayoutEffect(() => {
		const element = ref.current;
		const from = id ? readMorph(id) : undefined;
		if (!element || !from) return;
		const to = element.getBoundingClientRect();
		if (to.width === 0 || to.height === 0) return;
		const children = Array.from(element.children) as HTMLElement[];
		let controls: AnimationPlaybackControls[] = [];
		let start: () => void;
		if (prefersReducedMotion()) {
			start = () => {
				controls = [animate(element, { opacity: [0, 1] }, reducedTransition)];
			};
		} else {
			const background = getComputedStyle(element).backgroundColor;
			const x = from.rect.left - to.left;
			const y = from.rect.top - to.top;
			const scaleX = from.rect.width / to.width;
			const scaleY = from.rect.height / to.height;
			start = () => {
				element.style.transformOrigin = "0 0";
				controls = [
					animate(
						element,
						{
							x: [x, 0],
							y: [y, 0],
							scaleX: [scaleX, 1],
							scaleY: [scaleY, 1],
							backgroundColor: [from.background, background],
						},
						spring.settle
					),
					...children.map((child) =>
						animate(child, { opacity: [0, 1] }, morph.childFade)
					),
				];
			};
		}
		frame.read(start);
		return () => {
			cancelFrame(start);
			controls.forEach((control) => control.stop());
			// A stopped morph must not leave the element scaled or its content hidden
			element.style.opacity = "";
			element.style.transform = "";
			element.style.transformOrigin = "";
			element.style.backgroundColor = "";
			children.forEach((child) => (child.style.opacity = ""));
		};
	}, [id]);
	return ref;
}

/**
 * Scopes shared-element ids. Elements only glide between boxes inside the same
 * scope, so a new scope (a reloaded thread, a preset jump) starts settled
 * instead of flying an element in from a screen that is gone.
 */
function SharedElementGroup({
	scope,
	children,
}: {
	scope: string;
	children: React.ReactNode;
}) {
	return <LayoutGroup id={scope}>{children}</LayoutGroup>;
}

type SharedElementProps = Omit<HTMLMotionProps<"span">, "layoutId"> & {
	/** The element glides between every box rendered under this id in its scope */
	layoutId: string;
};

/**
 * One element that glides from box to box as its owner changes, such as the
 * highlight behind the active row of a list. It retargets mid-flight on
 * `spring.snappy` by default and jumps to its new box under reduced motion.
 */
function SharedElement({
	layoutId,
	transition = spring.snappy,
	...props
}: SharedElementProps) {
	const { reduced } = useMotionPreference();
	return (
		<motion.span
			data-slot="shared-element"
			layoutId={layoutId}
			transition={reduced ? jump : transition}
			{...props}
		/>
	);
}

const jump: Transition = { duration: 0 };

export { SharedElement, SharedElementGroup };
