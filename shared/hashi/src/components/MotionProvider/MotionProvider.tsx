import * as React from "react";
import { MotionConfig } from "motion/react";

import { useMotionPreference } from "@zenml/hashi/hooks/use-motion-preference";

export type MotionProviderProps = {
	children: React.ReactNode;
};

/**
 * Kaizen's motion policy for everything inside it that uses motion/react.
 * Under reduced motion (the OS setting or the page toggle) transforms and
 * layout jump, opacity keeps its timing, and morphs become 150 ms linear
 * crossfades through their own reduced transition, as in the prototype's
 * MotionConfig "user". CSS motion reads the OS setting through
 * `prefers-reduced-motion`; the orb and push layouts also read the page
 * toggle. Other brands do not mount it, so their data-motion policy is
 * unchanged.
 */
export function MotionProvider({ children }: MotionProviderProps) {
	const { reduced } = useMotionPreference();
	return (
		<MotionConfig reducedMotion={reduced ? "always" : "never"}>
			{children}
		</MotionConfig>
	);
}
