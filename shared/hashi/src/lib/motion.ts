/**
 * Motion values copied verbatim from the Kaizen prototype, the one source for
 * every Hashi motion preset. The module has no dependencies, so CSS-only
 * consumers and tokens never load a motion runtime: a spring here is plain
 * data that a runtime reads. Every value with a CSS use has a twin variable in
 * `globals.css`; `cssTwins` lists the pairs and
 * `src/storybook/motion-twins.test.ts` checks they are equal. Values are never
 * retuned; differences between similar values (the arrival caps, the 400 ms
 * roll cleanup next to the 350 ms roll) are real and kept apart.
 *
 * Units follow the prototype: durations, delays and stagger steps in seconds
 * (what a motion runtime takes), waits and timers in milliseconds. The CSS
 * twins are in milliseconds.
 */

/** A spring with no mass, rest threshold or duration: the runtime defaults apply, as in the prototype. */
export type Spring = {
	readonly type: "spring";
	readonly stiffness: number;
	readonly damping: number;
};

/** Cubic-bezier control points. */
export type Bezier = readonly [number, number, number, number];

export const spring = {
	/** Panels, drawers, push, card morphs */
	settle: { type: "spring", stiffness: 170, damping: 26 },
	/** Pills, chips, buttons, selection */
	snappy: { type: "spring", stiffness: 380, damping: 26 },
	/** Orb crossfades */
	gentle: { type: "spring", stiffness: 90, damping: 19 },
	/** Success flood only */
	bouncy: { type: "spring", stiffness: 300, damping: 16 },
} as const satisfies Record<string, Spring>;

/** Seconds, except the dimensionless exit factor. */
export const dur = {
	press: 0.1,
	feedback: 0.15,
	enter: 0.3,
	fadeUp: 0.28,
	settle: 0.42,
	roll: 0.35,
	glide: 0.2,
	/** Every morph collapses to this crossfade under reduced motion */
	reduced: 0.15,
	/** Exits run at 70% of their entrance */
	exitFactor: 0.7,
} as const;

/**
 * The prototype calls `settle` "out" and `emphasis` "inOut". They get their own
 * names here because Hashi's `ease-out` and `ease-in-out` keep Tailwind's
 * curves for every existing component.
 */
export const ease = {
	settle: [0.22, 1, 0.36, 1],
	emphasis: [0.65, 0, 0.35, 1],
	drawer: [0.32, 0.72, 0, 1],
	glide: [0.23, 1, 0.32, 1],
	roll: [0.4, 0, 0.2, 1],
} as const satisfies Record<string, Bezier>;

/** Seconds between siblings; the index is capped at `max`. */
export const stagger = { row: 0.03, block: 0.07, max: 12 } as const;

/** Milliseconds */
export const wait = {
	/** Show a skeleton only when loading outlasts this */
	skeleton: 150,
	skeletonFade: 200,
	/** A primary action resolves within this */
	pendingMax: 700,
	/** "Working" text appears only after this */
	workingLabel: 1000,
} as const;

/** Seconds of delay for the sibling at `index`, capped like the CSS cascades. */
export function staggerDelay(
	index: number,
	step: number = stagger.row
): number {
	return Math.min(index, stagger.max) * step;
}

/** What a morph becomes under reduced motion: a linear crossfade. */
export const reducedTransition = {
	duration: dur.reduced,
	ease: "linear",
} as const;

/** Press scales: buttons and cards sink by these on press (Kaizen). */
export const press = { button: 0.98, card: 0.99 } as const;

/**
 * Entrance keyframes from the chat motion stylesheet. Durations in seconds.
 * `arrive` and `cascade` cap at different indices than `stagger.max`: an
 * arriving message holds from its sixth block, an opening fold from its
 * ninth row.
 */
export const entrance = {
	/** Blur an entering word or block starts from, in px */
	blur: 4,
	/** Distance an entering row rises, in px */
	rise: 6,
	blurIn: 0.3,
	fadeUp: 0.28,
	settle: 0.42,
	/** A drawing mark loops on the emphasis curve */
	markDraw: 1.8,
	arrive: { duration: 0.42, step: 0.07, cap: 5 },
	cascade: { duration: 0.28, step: 0.03, cap: 8 },
	swap: 0.22,
	/** Data blocks that play once when their message arrives live */
	grow: 0.52,
	pop: 0.28,
	popScale: 0.4,
	drawX: 0.7,
	fade: 0.2,
} as const;

/** Delay in seconds of an arriving block at `index` (zero-based). */
export function arriveDelay(index: number, after = 0): number {
	return after + Math.min(index, entrance.arrive.cap) * entrance.arrive.step;
}

/** Delay in seconds of a cascading row at `index` (zero-based). */
export function cascadeDelay(index: number): number {
	return Math.min(index, entrance.cascade.cap) * entrance.cascade.step;
}

/**
 * One-shot shared-element morphs. The child fade uses the runtime's named
 * `easeOut`, which is not `ease.settle`.
 */
export const morph = {
	/** A captured box older than this is ignored, in ms */
	freshMs: 1500,
	childFade: { delay: 0.14, duration: 0.18, ease: "easeOut" },
} as const;

/** A side slot that pushes content: it enters from 24 px right and fades. */
export const slot = {
	offset: 24,
	enter: 0.18,
	exit: 0.14,
	/** A gliding slot grows and shrinks its width over this long, both ways, so a gutter can transition in step */
	glide: 0.26,
} as const;

/** A label that swaps in place rises from 4 px below and leaves 4 px above. */
export const relabel = { rise: 4 } as const;

/** Rolling digits: the roll lasts `dur.roll`; the old digits clear after `cleanupMs`. */
export const roll = { cleanupMs: 400 } as const;

/** Tooltip timing and placement. */
export const hint = {
	delayMs: 300,
	offset: 6,
	collisionPadding: 8,
	scale: 0.97,
} as const;

/** Dialogs fade in from this scale. */
export const dialog = { scale: 0.98 } as const;

/** How long a toast stays, in ms. */
export const toast = { lifetimeMs: 6000 } as const;

/** Canvas viewport moves, in ms. The selection glide eases with a quintic out curve. */
export const canvas = {
	glideMs: 360,
	zoomMs: 150,
	fitMs: 200,
} as const;

/** The quintic ease-out a canvas glide uses. */
export function quinticOut(t: number): number {
	return 1 - (1 - t) ** 5;
}

/** A running step's elapsed time ticks every `intervalMs`. */
export const elapsed = { intervalMs: 1000 } as const;

/**
 * Per-index delays of chart blocks that animate when they arrive live, in ms:
 * `base + index × step`.
 */
export const chartDelay = {
	replayGrid: { base: 0, step: 12 },
	sessionStrip: { base: 200, step: 40 },
	spendChange: { base: 200, step: 60 },
	versionBars: { base: 200, step: 60 },
	driftHistogram: { base: 150, step: 35 },
} as const;

/** Spinner periods, in seconds: a running step turns slowly, a plain spinner at the default rate. */
export const spin = { running: 5, spinner: 1 } as const;

/** Formats a bezier for CSS. */
export function cubicBezier(points: Bezier): string {
	return `cubic-bezier(${points.join(", ")})`;
}

const ms = (seconds: number) => `${Math.round(seconds * 1000)}ms`;
const kebab = (name: string) =>
	name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * Every CSS twin in `globals.css` with the value it must hold, derived from
 * the constants above.
 */
export const cssTwins: ReadonlyArray<readonly [string, string]> = [
	...Object.entries(dur).map(([name, value]) =>
		name === "exitFactor"
			? (["--motion-exit-factor", String(value)] as const)
			: ([`--motion-${kebab(name)}`, ms(value)] as const)
	),
	...Object.entries(ease).map(
		([name, points]) => [`--motion-ease-${name}`, cubicBezier(points)] as const
	),
	...Object.entries(spring).flatMap(([name, s]) => [
		[`--motion-spring-${name}-stiffness`, String(s.stiffness)] as const,
		[`--motion-spring-${name}-damping`, String(s.damping)] as const,
	]),
	["--motion-stagger-row", ms(stagger.row)],
	["--motion-stagger-block", ms(stagger.block)],
	["--motion-stagger-max", String(stagger.max)],
	...Object.entries(wait).map(
		([name, value]) => [`--motion-wait-${kebab(name)}`, `${value}ms`] as const
	),
	["--motion-blur", `${entrance.blur}px`],
	["--motion-rise", `${entrance.rise}px`],
	["--motion-blur-in", ms(entrance.blurIn)],
	["--motion-mark-draw", ms(entrance.markDraw)],
	["--motion-arrive", ms(entrance.arrive.duration)],
	["--motion-arrive-step", ms(entrance.arrive.step)],
	["--motion-arrive-cap", String(entrance.arrive.cap)],
	["--motion-cascade", ms(entrance.cascade.duration)],
	["--motion-cascade-step", ms(entrance.cascade.step)],
	["--motion-cascade-cap", String(entrance.cascade.cap)],
	["--motion-swap", ms(entrance.swap)],
	["--motion-grow", ms(entrance.grow)],
	["--motion-pop", ms(entrance.pop)],
	["--motion-pop-scale", String(entrance.popScale)],
	["--motion-draw-x", ms(entrance.drawX)],
	["--motion-fade", ms(entrance.fade)],
	["--motion-slot-offset", `${slot.offset}px`],
	["--motion-slot-enter", ms(slot.enter)],
	["--motion-slot-exit", ms(slot.exit)],
	["--motion-relabel-rise", `${relabel.rise}px`],
	["--motion-hint-scale", String(hint.scale)],
	["--motion-dialog-scale", String(dialog.scale)],
];
