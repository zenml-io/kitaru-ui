// BotIcons dir-01 orb (spec/orb). Static by default; `animated` runs the live port for the one orb per
// screen that shows state (header, Home hero).
import {
	useEffect,
	useEffectEvent,
	useId,
	useRef,
	useSyncExternalStore,
	type CSSProperties,
	type ReactNode,
} from "react";
import {
	animate,
	motion,
	useMotionValue,
	useTransform,
	type Transition,
} from "motion/react";

import { useMotionPreference } from "@zenml/hashi/hooks/use-motion-preference";
import { dur, ease, reducedTransition, spring } from "@zenml/hashi/lib/motion";
import { cn } from "@zenml/hashi/lib/utils";

import {
	artData,
	artFor,
	checkPath,
	glowReach,
	swirlAngle,
	type Art,
	type OrbArt,
	type OrbHue,
	type OrbTone,
	type OrbState,
	type Stop,
} from "./art";
import { textures } from "./texture";

// SVG pieces of the dir-01 resting frames, in the 24 viewBox and the same structure as the exported files.
// The static orb stacks them in one <svg>; the live orb gives each its own layer so it can move them.
/** useId output is not safe inside url(#…) */
function useSvgId(): string {
	return `orb${useId().replace(/[^\w-]/g, "")}`;
}

/** 0..1 from an id (FNV-1a), to desync loops across instances */
function seedFor(id: string): number {
	let hash = 0x811c9dc5;
	for (let index = 0; index < id.length; index++)
		hash = Math.imul(hash ^ id.charCodeAt(index), 0x01000193);
	// FNV alone barely moves the top bits when ids differ in their last character (React's "_r_31_" and "_r_38_"),
	// so siblings blinked together; murmur3's finalizer spreads every input bit across the result
	hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
	hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
	hash ^= hash >>> 16;
	return (hash >>> 0) / 0x100000000;
}

function Stops({ stops }: { stops: Stop[] }) {
	return stops.map((stop) => (
		<stop
			key={stop.offset}
			offset={stop.offset}
			stopColor={stop.color}
			stopOpacity={stop.opacity}
		/>
	));
}

/** Everything inside is clipped to the orb */
function Clip({
	id,
	art,
	children,
}: {
	id: string;
	art: Art;
	children: ReactNode;
}) {
	return (
		<>
			<defs>
				<clipPath id={`${id}-clip`}>
					<circle cx="12" cy="12" r={art.geo.r} />
				</clipPath>
			</defs>
			<g clipPath={`url(#${id}-clip)`}>{children}</g>
		</>
	);
}

/** The orb body: the resting fill, or the success disc */
function Disc({ id, art, stops }: { id: string; art: Art; stops: Stop[] }) {
	const { r, fill } = art.geo;
	return (
		<>
			<defs>
				<radialGradient
					id={`${id}-fill`}
					gradientUnits="userSpaceOnUse"
					cx={fill.cx}
					cy={fill.cy}
					r={fill.r}
				>
					<Stops stops={stops} />
				</radialGradient>
			</defs>
			<circle cx="12" cy="12" r={r} fill={`url(#${id}-fill)`} />
		</>
	);
}

/**
 * The working field and its core, blurred and turned to the export's resting angle. The live orb draws
 * the wedges and the core on separate layers so the core can orbit at its own speed.
 */
function Swirl({
	id,
	art,
	part = "all",
}: {
	id: string;
	art: Art;
	part?: "all" | "field" | "core";
}) {
	const { r, core, blur } = art.geo;
	return (
		<>
			<defs>
				<radialGradient
					id={`${id}-core`}
					gradientUnits="userSpaceOnUse"
					cx={core.cx}
					cy={core.cy}
					r={core.r}
				>
					<Stops stops={art.core} />
				</radialGradient>
				<clipPath id={`${id}-work`}>
					<circle cx="12" cy="12" r={r} />
				</clipPath>
				<filter
					id={`${id}-blur`}
					filterUnits="userSpaceOnUse"
					x={blur.x}
					y={blur.x}
					width={blur.size}
					height={blur.size}
					colorInterpolationFilters="sRGB"
				>
					<feGaussianBlur stdDeviation="1.68" />
				</filter>
			</defs>
			<g transform={`rotate(${swirlAngle} 12 12)`}>
				<g filter={`url(#${id}-blur)`}>
					<g clipPath={`url(#${id}-work)`}>
						{part !== "core" &&
							art.wedges.map((wedge) => (
								<path key={wedge.d} d={wedge.d} fill={wedge.color} />
							))}
						{part !== "field" && (
							<circle cx="12" cy="12" r={r} fill={`url(#${id}-core)`} />
						)}
					</g>
				</g>
			</g>
		</>
	);
}

/**
 * The working shimmer band, where the export caught it. `sweep` draws it as an endless stripe so the live
 * orb can slide it across; the export bounds it by an offset circle the orb clip hides anyway.
 */
function Band({
	id,
	art,
	sweep = false,
}: {
	id: string;
	art: Art;
	sweep?: boolean;
}) {
	const { r, band } = art.geo;
	return (
		<>
			<defs>
				<linearGradient
					id={`${id}-band`}
					gradientUnits="userSpaceOnUse"
					x1={band.x1}
					y1={band.y1}
					x2={band.x2}
					y2={band.y2}
				>
					<Stops stops={art.band} />
				</linearGradient>
			</defs>
			{sweep ? (
				<rect
					x={-48}
					y={0}
					width={120}
					height={24}
					fill={`url(#${id}-band)`}
					opacity={0.7}
				/>
			) : (
				<rect
					x={band.x}
					y={band.y}
					width={r * 2}
					height={r * 2}
					rx={r}
					fill={`url(#${id}-band)`}
					opacity={0.7}
				/>
			)}
		</>
	);
}

/** Hover light inside the orb: a paler middle and a rim light. Hidden until `.orb-hover` shows it. */
function HoverLight({ id, art }: { id: string; art: Art }) {
	const { r } = art.geo;
	return (
		<g className="orb-hover">
			<defs>
				<radialGradient
					id={`${id}-hover`}
					gradientUnits="userSpaceOnUse"
					cx={12 - 0.12 * r}
					cy={12 - 0.2 * r}
					r={1.6413 * r}
				>
					<Stops stops={art.hoverLight} />
				</radialGradient>
				<radialGradient
					id={`${id}-rim`}
					gradientUnits="userSpaceOnUse"
					cx="12"
					cy="12"
					r={r}
				>
					<Stops stops={art.rim} />
				</radialGradient>
			</defs>
			{/* The shader pales the middle by about half a ramp stop; the CSS fallback's full-strength wash reads flat */}
			<circle cx="12" cy="12" r={r} fill={`url(#${id}-hover)`} opacity={0.6} />
			<circle cx="12" cy="12" r={r} fill={`url(#${id}-rim)`} />
		</g>
	);
}

/** Hover glow just outside the edge; sits under the orb */
function Glow({ id, art }: { id: string; art: Art }) {
	return (
		<g className="orb-hover">
			<defs>
				<radialGradient
					id={`${id}-glow`}
					gradientUnits="userSpaceOnUse"
					cx="12"
					cy="12"
					r={art.geo.r + glowReach}
				>
					<Stops stops={art.glow} />
				</radialGradient>
			</defs>
			<circle
				cx="12"
				cy="12"
				r={art.geo.r + glowReach}
				fill={`url(#${id}-glow)`}
			/>
		</g>
	);
}

function Eyes({ art, className }: { art: Art; className?: string }) {
	const { dx, r } = art.geo.eye;
	return (
		<g className={className}>
			<ellipse cx={12 - dx} cy="12" rx={r} ry={r} fill={art.eye} />
			<ellipse cx={12 + dx} cy="12" rx={r} ry={r} fill={art.eye} />
		</g>
	);
}

/** Smiling eyes (^ ^) that replace the round ones on hover. Hidden until `.orb-joy` shows them. */
function HappyEyes({ art }: { art: Art }) {
	const { dx, r } = art.geo.eye;
	const arc = (cx: number) =>
		`M ${cx - 1.05 * r} ${12 + 0.4 * r} Q ${cx} ${12 - 1.8 * r} ${cx + 1.05 * r} ${12 + 0.4 * r}`;
	return (
		<g className="orb-joy">
			<g className="orb-joy-bob">
				{[12 - dx, 12 + dx].map((cx) => (
					<path
						key={cx}
						d={arc(cx)}
						stroke={art.eye}
						strokeWidth={0.75 * r}
						strokeLinecap="round"
						fill="none"
					/>
				))}
			</g>
		</g>
	);
}

const checkProps = (art: Art) =>
	({
		d: checkPath,
		stroke: art.check,
		strokeWidth: art.geo.check,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		fill: "none",
	}) as const;

/** The settled frame for a state, drawn like the exported SVG, plus dir-01 hover. No loops or transitions. */
function StaticOrb({
	hue,
	state,
	size,
	art,
	tone,
	className,
}: {
	hue: OrbHue;
	state: OrbState;
	size: number;
	art: OrbArt;
	tone: OrbTone;
	className?: string;
}) {
	const id = useSvgId();
	const data = artData(hue, art, tone);
	return (
		<svg
			data-kz="Orb"
			data-kz-variant={`${hue}-${state}`}
			data-orb
			data-state={state}
			data-art={art}
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden
			className={cn("orb-lift shrink-0 select-none", className)}
			style={{ width: size, height: size }}
		>
			<g className="orb-hop">
				{state === "default" && <Glow id={id} art={data} />}
				<Clip id={id} art={data}>
					<Disc
						id={id}
						art={data}
						stops={state === "success" ? data.solid : data.fill}
					/>
					{state === "working" && (
						<>
							<Swirl id={id} art={data} />
							<Band id={id} art={data} />
						</>
					)}
					{state === "default" && <HoverLight id={id} art={data} />}
				</Clip>
				{state === "default" && (
					<>
						<Eyes art={data} className="orb-eyes" />
						<HappyEyes art={data} />
					</>
				)}
				{state === "success" && (
					<g>
						<path {...checkProps(data)} />
					</g>
				)}
			</g>
		</svg>
	);
}

// The animated orb: BotIcons dir-01 rebuilt on the exported art in SVG and CSS, no WebGL. Each part sits on
// its own layer: loops are CSS transforms (compositor only), state changes are springs from @/motion.
const layer = "absolute inset-0 size-full";
/** Blink periods of the `.orb-blink-N` classes in globals.css, in seconds */
const blinkPeriods = [4.2, 5.4, 6.6, 7.8, 9];

function Layer({
	children,
	overflow = false,
}: {
	children: ReactNode;
	overflow?: boolean;
}) {
	return (
		<svg
			className={layer}
			viewBox="0 0 24 24"
			fill="none"
			overflow={overflow ? "visible" : undefined}
		>
			{children}
		</svg>
	);
}

function LiveOrb({
	hue,
	state,
	size,
	art,
	tone,
	className,
}: {
	hue: OrbHue;
	state: OrbState;
	size: number;
	art: OrbArt;
	tone: OrbTone;
	className?: string;
}) {
	const id = useSvgId();
	const seed = seedFor(id);
	const data = artData(hue, art, tone);
	const texture = textures();
	// Live loops are compositor-only CSS animations, so off-screen orbs and hidden tabs cost no main-thread time and
	// need no pausing. An IntersectionObserver would make it worse: while composited animations run, any observer on
	// the page forces a main-thread frame every vsync (20 live orbs: 9.9% busy with one, 2.4% without, measured in
	// headless Chromium).
	const { reduced } = useMotionPreference();
	const fade: Transition = reduced ? reducedTransition : spring.gentle;
	const success = state === "success";
	const { r } = data.geo;
	// The shader's `big`: grain, wobble and full-strength noise only above 24px
	const big = art === 40;
	const detail = big ? 1 : 0.4;
	const toPercent = (units: number) => `${((units / 24) * 100).toFixed(3)}%`;
	const orbClip = `circle(${toPercent(r)} at 50% 50%)`;

	// dir-01 drives success from one weight: the solid front sits at 1.4× it with a soft 0.32 edge, the check
	// fades in between 0.35 and 0.9, and entering success pops the orb with spring.bouncy
	const flood = useMotionValue(success ? 1 : 0);
	const pop = useMotionValue(1);
	const checkDraw = useMotionValue(1);
	const settled = useRef(success);
	// `reduced` is read at the moment the state changes, not followed afterwards
	const startFlood = useEffectEvent((success: boolean) => {
		const running = [
			animate(
				flood,
				success ? 1 : 0,
				reduced ? reducedTransition : spring.settle
			),
		];
		if (success && !reduced) {
			checkDraw.set(0);
			running.push(
				animate(checkDraw, 1, {
					delay: 0.16,
					duration: dur.settle,
					ease: ease.settle,
				})
			);
			running.push(animate(pop, 1, { ...spring.bouncy, velocity: -1.1 }));
		}
		return () => running.forEach((animation) => animation.stop());
	});
	useEffect(() => {
		// Only a state change starts the flood
		if (settled.current === success) return;
		settled.current = success;
		return startFlood(success);
	}, [success]);
	// The mask's closest side is 12 units; the front is measured in orb radii
	const floodMask = useTransform(flood, (value) => {
		const front = value * 1.4;
		const at = (radii: number) => toPercent(Math.max(0, radii) * r * 2);
		return `radial-gradient(circle closest-side at 50% 50%, black ${at(front - 0.32)}, transparent ${at(front)})`;
	});
	const checkOpacity = useTransform(flood, [0.35, 0.9], [0, 1]);

	return (
		<span
			data-kz="Orb"
			data-kz-variant={`${hue}-${state}`}
			data-orb
			data-state={state}
			data-art={art}
			aria-hidden
			className={cn("relative block shrink-0 select-none", className)}
			style={{ width: size, height: size }}
		>
			<span className="orb-lift absolute inset-0">
				<span className={cn(layer, "orb-hop")}>
					<motion.span className={layer} style={{ scale: pop }}>
						<Layer>
							<Glow id={`${id}-glow`} art={data} />
						</Layer>
						<Layer>
							<Clip id={`${id}-base`} art={data}>
								<Disc id={`${id}-base`} art={data} stops={data.fill} />
							</Clip>
						</Layer>

						<motion.span
							className={layer}
							initial={false}
							animate={{ opacity: state === "working" ? 1 : 0 }}
							transition={fade}
						>
							<span className={cn(layer, big && "orb-wobble")}>
								<span className={cn(layer, "orb-spin")}>
									<Layer>
										<Clip id={`${id}-field`} art={data}>
											<Swirl id={`${id}-field`} art={data} part="field" />
										</Clip>
									</Layer>
								</span>
								<span className={cn(layer, "orb-core")}>
									<Layer>
										<Clip id={`${id}-core`} art={data}>
											<Swirl id={`${id}-core`} art={data} part="core" />
										</Clip>
									</Layer>
								</span>
							</span>
						</motion.span>

						<span className={layer} style={{ clipPath: orbClip }}>
							<span
								className={cn(layer, "orb-drift")}
								style={{ animationDelay: `${-seed * 48}s` }}
							>
								<span className={cn(layer, "orb-spin")}>
									<span className={cn(layer, "orb-mottle")}>
										<span
											className={layer}
											style={{
												background: data.mottle.light,
												maskImage: texture.pale,
												opacity: 0.22 * detail,
											}}
										/>
										<span
											className={layer}
											style={{
												background: data.mottle.deep,
												maskImage: texture.deep,
												opacity: 0.2 * detail,
											}}
										/>
									</span>
								</span>
							</span>
						</span>

						<motion.span
							className={layer}
							style={{ clipPath: orbClip }}
							initial={false}
							animate={{ opacity: state === "working" ? 1 : 0 }}
							transition={fade}
						>
							<span
								className={cn(layer, "orb-band")}
								style={
									{
										"--orb-band-from": toPercent(-0.56 * 3.6 * r),
										"--orb-band-to": toPercent(0.44 * 3.6 * r),
										animationDelay: `${-((seed * 3) % 2)}s`,
									} as CSSProperties
								}
							>
								<Layer overflow>
									<Band id={`${id}-band`} art={data} sweep />
								</Layer>
							</span>
						</motion.span>

						<Layer>
							<Clip id={`${id}-hover`} art={data}>
								<HoverLight id={`${id}-hover`} art={data} />
							</Clip>
						</Layer>

						<motion.span
							className={layer}
							style={{
								opacity: reduced ? flood : 1,
								maskImage: reduced ? "none" : floodMask,
							}}
						>
							<Layer>
								<Clip id={`${id}-solid`} art={data}>
									<Disc id={`${id}-solid`} art={data} stops={data.solid} />
								</Clip>
							</Layer>
						</motion.span>

						{big && (
							<span
								className={cn(layer, "orb-grain-wrap")}
								style={{ clipPath: orbClip, opacity: 0.02 }}
							>
								<span
									className="orb-grain absolute"
									style={{ inset: "-12.5%", backgroundImage: texture.grain }}
								/>
							</span>
						)}

						<motion.span
							className={layer}
							initial={false}
							animate={{
								opacity: state === "default" ? 1 : 0,
								scaleY: state === "default" ? 1 : 0.06,
							}}
							transition={fade}
						>
							<span
								className={cn(
									layer,
									`orb-blink-${Math.floor(seed * blinkPeriods.length)}`
								)}
								style={{ animationDelay: `${-seed * 9}s` }}
							>
								<Layer>
									<Eyes art={data} className="orb-eyes" />
								</Layer>
							</span>
							{/* Outside the blink, so a blink never catches the smile */}
							<Layer>
								<HappyEyes art={data} />
							</Layer>
						</motion.span>

						<motion.svg
							className={layer}
							viewBox="0 0 24 24"
							fill="none"
							style={{ opacity: checkOpacity }}
						>
							<motion.path
								{...checkProps(data)}
								style={{ pathLength: checkDraw }}
							/>
						</motion.svg>
					</motion.span>
				</span>
			</span>
		</span>
	);
}

export type { OrbHue, OrbState, OrbTone };
export { ORB_HUES, orbHueFor } from "./palette";

function subscribeToRoot(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class", "data-app"],
	});
	return () => observer.disconnect();
}

function isKaizenDark() {
	const root = document.documentElement;
	return root.dataset.app === "kaizen" && root.classList.contains("dark");
}

/** The dark drawing set is Kaizen's dark theme; the other brands' dark themes keep the light orb they always had */
function useKaizenDark() {
	return useSyncExternalStore(subscribeToRoot, isKaizenDark, () => false);
}

export function Orb({
	hue,
	state = "default",
	size = 24,
	art,
	animated = false,
	tone,
	className,
}: {
	hue: OrbHue;
	state?: OrbState;
	size?: number;
	/** Override the drawing, e.g. Home's working rows use the 16 art at 24 */
	art?: OrbArt;
	/** Loops and state transitions. Off: the settled frame for the state, like the exported SVG. */
	animated?: boolean;
	/** The drawing set. Unless set, Kaizen pages follow `.dark` on <html>; other brands keep the light drawing */
	tone?: OrbTone;
	className?: string;
}) {
	const dark = useKaizenDark();
	const props = {
		hue,
		state,
		size,
		art: art ?? artFor(size),
		tone: tone ?? (dark ? "dark" : "light"),
		className,
	};
	return animated ? <LiveOrb {...props} /> : <StaticOrb {...props} />;
}
