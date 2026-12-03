import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@zenml/hashi/lib/utils";

/**
 * CSS-only: no motion runtime. `swap` is content replaced in place (a drawer
 * step, a tab, a session), rising 6 px over 220 ms. `fade` is a screen or
 * panel body that mounts in place, fading over 200 ms without moving, so
 * shared-element morphs measure true positions. Both settle on the settle
 * curve with a backwards fill, so no transform lingers to trap popovers.
 * Under reduced motion the new content appears at once.
 */
const crossfadeVariants = cva("", {
	variants: {
		variant: {
			swap: "",
			fade: "",
		},
		animate: {
			true: "motion-reduce:animate-none",
			false: "",
		},
	},
	compoundVariants: [
		{ variant: "swap", animate: true, className: "animate-motion-swap" },
		{ variant: "fade", animate: true, className: "animate-motion-fade" },
	],
	defaultVariants: { variant: "swap", animate: false },
});

export type MotionCrossfadeProps = React.ComponentProps<"div"> &
	Pick<VariantProps<typeof crossfadeVariants>, "variant"> & {
		/** Identity of the content; a new key remounts it and plays the entrance */
		swapKey: React.Key;
		/**
		 * Play the entrance on the first mount too. Off by default: content that
		 * is already there (loaded history, a restored view) renders settled, and
		 * only later swaps animate.
		 */
		initial?: boolean;
	};

/** Remounts its content when `swapKey` changes and plays a short entrance. */
export function MotionCrossfade({
	swapKey,
	variant = "swap",
	initial = false,
	className,
	children,
	...props
}: MotionCrossfadeProps) {
	// Once the key has changed, every later swap animates as well
	const [firstKey] = React.useState(swapKey);
	const [changed, setChanged] = React.useState(false);
	if (!changed && !Object.is(swapKey, firstKey)) setChanged(true);
	const animate = initial || changed || !Object.is(swapKey, firstKey);

	return (
		<div
			key={swapKey}
			data-slot="motion-crossfade"
			data-variant={variant}
			data-animate={animate ? "" : undefined}
			className={cn(crossfadeVariants({ variant, animate }), className)}
			{...props}
		>
			{children}
		</div>
	);
}

export { crossfadeVariants };
