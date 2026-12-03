"use client";
// Signup showcase pane: two radial-gradient blobs under a dots shader, with
// the brand copy carousel (or any children) centered on top. Palette data
// lives in `lib/backdrop-palettes` (SIGNUP_SHOWCASE) so the hex values can be
// shared with non-component consumers.
//
// Like GrainGradientBg, this stays prop-driven: callers pass `theme` (the
// shader cannot read the page's dark class) and `animate` (driven by
// prefers-reduced-motion at the page level).
import { GrainGradient } from "@paper-design/shaders-react";
import type * as React from "react";
import {
	SIGNUP_SHOWCASE,
	type PaletteTheme,
	type SignupBrand,
} from "../../lib/backdrop-palettes";
import { cn } from "../../lib/utils";

export function SignupShowcase({
	brand = "kitaru",
	theme,
	animate,
	children,
	className,
}: {
	brand?: SignupBrand;
	theme: PaletteTheme;
	animate: boolean;
	className?: string;
	children?: React.ReactNode;
}) {
	const config = SIGNUP_SHOWCASE[brand][theme];

	return (
		<div
			className={cn("relative size-full overflow-hidden rounded-lg", className)}
			style={{
				backgroundColor: config.panel,
				backgroundImage: `radial-gradient(circle farthest-corner at 20% 15%, ${config.blobA} 0%, transparent 60%), radial-gradient(circle farthest-corner at 85% 85%, ${config.blobB} 0%, transparent 60%)`,
			}}
		>
			<GrainGradient
				className={cn(
					"absolute inset-0 size-full",
					config.blend && "opacity-90 mix-blend-darken"
				)}
				shape="dots"
				colors={config.shaderColors}
				speed={animate ? config.speed : 0}
				scale={config.scale}
				rotation={config.rotation}
				noise={config.noise}
				offsetX={-0.55}
				offsetY={-0.85}
				softness={1}
				intensity={1}
				// `@paper-design/shaders-react` rejects "transparent" — needs alpha-hex.
				colorBack="#00000000"
			/>
			<div className="relative z-10 flex h-full items-center justify-center">
				{children}
			</div>
		</div>
	);
}
