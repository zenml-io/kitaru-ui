import * as React from "react";
import { flushSync } from "react-dom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown } from "lucide-react";
import { expect } from "storybook/test";

import { useChanged } from "@zenml/hashi/hooks/use-changed";
import {
	arriveDelay,
	cascadeDelay,
	entrance,
	stagger,
	staggerDelay,
} from "@zenml/hashi/lib/motion";
import { Button } from "@zenml/hashi/primitives/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@zenml/hashi/primitives/collapsible";

import {
	MotionArrival,
	MotionArrivalMark,
	chartArrivalDelay,
	type MotionArrivalPreset,
} from "./MotionArrival";

const meta = {
	title: "Components/MotionArrival",
	component: MotionArrival,
	parameters: { layout: "padded" },
} satisfies Meta<typeof MotionArrival>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Replay remounts the arrival live, so it plays from its start every time,
 * including in the middle of a previous run. Load settled remounts it as
 * loaded history, which never animates.
 */
function useArrival(initial: "live" | "loaded" = "loaded") {
	const [state, setState] = React.useState({
		epoch: 0,
		live: initial === "live",
	});
	return {
		key: state.epoch,
		live: state.live,
		replay: () => setState((s) => ({ epoch: s.epoch + 1, live: true })),
		load: () => setState((s) => ({ epoch: s.epoch + 1, live: false })),
	};
}

function Controls({
	onReplay,
	onLoad,
}: {
	onReplay: () => void;
	onLoad?: () => void;
}) {
	return (
		<div className="flex gap-2">
			<Button size="sm" variant="outline" onClick={onReplay}>
				Replay
			</Button>
			{onLoad && (
				<Button size="sm" variant="ghost" onClick={onLoad}>
					Load settled
				</Button>
			)}
		</div>
	);
}

function Author({ name, hold = false }: { name: string; hold?: boolean }) {
	return (
		<div className="flex items-center gap-2" data-hold={hold ? "" : undefined}>
			<span aria-hidden className="size-6 shrink-0 rounded-full bg-primary" />
			<span className="text-body font-semibold text-foreground">{name}</span>
		</div>
	);
}

/** The computed entrance of an element, durations and delays in seconds */
function entranceOf(element: Element) {
	const style = getComputedStyle(element);
	const seconds = (value: string) =>
		value.trim().endsWith("ms") ? parseFloat(value) / 1000 : parseFloat(value);
	return {
		name: style.animationName,
		duration: seconds(style.animationDuration),
		delay: seconds(style.animationDelay),
		fill: style.animationFillMode,
	};
}

/**
 * Under reduced motion every entrance snaps to its end state: true (after
 * checking that nothing animates) when the probe should stop there.
 */
async function snapsUnderReducedMotion(elements: Element[]) {
	if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
		return false;
	for (const element of elements)
		await expect(entranceOf(element).name).toBe("none");
	return true;
}

function childrenOf(canvas: HTMLElement, selector: string) {
	const parent = canvas.querySelector(selector);
	if (!parent) throw new Error(`no ${selector}`);
	return [...parent.children];
}

export const Default: Story = {
	args: { preset: "arrive", after: 0 },
	render: function Render(args) {
		const arrival = useArrival("live");
		return (
			<div className="flex w-[32rem] flex-col gap-6">
				<Controls onReplay={arrival.replay} onLoad={arrival.load} />
				<MotionArrival
					key={arrival.key}
					{...args}
					live={arrival.live}
					className="flex flex-col gap-4"
				>
					<Author name="Optimization Bot" hold />
					<h2 className="text-h20 text-balance text-foreground">
						Spend fell 6% this week, to $4,812.
					</h2>
					<p className="text-body text-pretty text-foreground">
						Most of the drop came from nightly-embeddings, which now reuses
						yesterday&apos;s vectors.
					</p>
					{/* A decision row last, like a reply that ends in an action: the row settles in and the button rides it */}
					<div className="flex items-center justify-between gap-4">
						<p className="text-body text-pretty text-muted-foreground">
							Nothing else moved by more than $10.
						</p>
						<Button size="sm">Merge</Button>
					</div>
				</MotionArrival>
			</div>
		);
	},
	play: async ({ canvasElement, args }) => {
		const [author, ...blocks] = childrenOf(canvasElement, "[data-arrival]");
		const held = (args.after ?? 0) / 1000;
		if (await snapsUnderReducedMotion(blocks)) return;
		// The held author row stays still and the blocks keep their own slots
		await expect(entranceOf(author!).name).toBe("none");
		blocks.forEach((block, offset) => {
			const played = entranceOf(block);
			expect(played.name).toBe("motion-settle");
			expect(played.duration).toBeCloseTo(entrance.arrive.duration);
			expect(played.delay).toBeCloseTo(held + arriveDelay(offset + 1));
			expect(played.fill).toBe("backwards");
		});
		await expect(
			getComputedStyle(document.documentElement)
				.getPropertyValue("--motion-blur")
				.trim()
		).toBe(`${entrance.blur}px`);
	},
};

/**
 * A reply held back 420 ms, the way the chat holds an answer while the
 * replay grid above it resolves: every block's delay starts after the hold.
 */
export const HeldReply: Story = {
	...Default,
	args: { preset: "arrive", after: 420 },
};

// ---------------------------------------------------------------------------
// The thread fixture: the prototype's cost-review chat at 1440×900, where →
// lands Optimization Bot's "finished" message live. The column, scroller and
// block sizes are the prototype's, so the arrival and the glide it starts can
// be compared with the recorded traces frame by frame.

/** The prototype thread's settled history above the arrival */
const historyHeight = 514;
/** A live arrival keeps this strip of the earlier thread in view (the prototype's CONTEXT_PX) */
const contextPx = 64;

const spendRows = [
	{ name: "nightly-embeddings", change: -297 },
	{ name: "retrain-weekly", change: -8 },
	{ name: "batch-scoring", change: -4 },
	{ name: "eval-nightly", change: 2 },
] as const;
const largest = Math.max(...spendRows.map((row) => Math.abs(row.change)));
const dollars = (value: number) =>
	`${value < 0 ? "−" : "+"}$${Math.abs(value).toLocaleString("en-US")}`;

function SpendChange({ live }: { live: boolean }) {
	return (
		<figure
			aria-label="Change in spend by pipeline, this week against last week"
			className="flex flex-col gap-2.5 rounded-lg border border-border px-4 py-3.5"
		>
			{spendRows.map((row, index) => (
				<div
					key={row.name}
					className="grid grid-cols-[minmax(0,10rem)_1fr_4rem] items-center gap-3"
				>
					<span
						className={
							index === 0
								? "truncate font-mono text-body text-foreground"
								: "truncate font-mono text-body text-muted-foreground"
						}
					>
						{row.name}
					</span>
					<span aria-hidden className="flex h-1.5 items-center">
						<MotionArrivalMark
							kind="draw-x"
							live={live}
							delay={chartArrivalDelay("spendChange", index)}
							className={
								index === 0
									? "h-full rounded-full bg-primary"
									: "h-full rounded-full bg-border"
							}
							style={{
								width: `${Math.max(1.5, (Math.abs(row.change) / largest) * 100)}%`,
							}}
						/>
					</span>
					<span
						className={
							index === 0
								? "text-right text-value font-medium text-foreground tabular-nums"
								: "text-right text-value text-tertiary-foreground tabular-nums"
						}
					>
						{dollars(row.change)}
					</span>
				</div>
			))}
		</figure>
	);
}

function FinishedMessage({ live }: { live: boolean }) {
	return (
		<MotionArrival live={live} className="flex flex-col gap-4">
			<Author name="Optimization Bot" />
			<h2 className="text-h20 text-balance text-foreground">
				Spend fell 6% this week, to $4,812.
			</h2>
			<SpendChange live={live} />
			<p className="text-body text-pretty text-foreground">
				Most of the drop came from{" "}
				<code className="inline-block rounded-sm border border-border bg-muted px-1 py-0.5 font-mono text-value text-foreground">
					nightly-embeddings
				</code>
				, which now reuses yesterday&apos;s vectors.
			</p>
		</MotionArrival>
	);
}

type Shown = "none" | "live" | "loaded";

/**
 * The thread follows a live arrival the way the prototype's chat does: it
 * glides (smooth scroll, instant under reduced motion) to keep a strip of the
 * earlier thread in view; loaded content just sits at the bottom.
 */
function Thread({ initial }: { initial: Shown }) {
	const [state, setState] = React.useState({ epoch: 0, shown: initial });
	const scroller = React.useRef<HTMLDivElement>(null);
	const previousHeight = React.useRef(0);

	React.useLayoutEffect(() => {
		const element = scroller.current;
		if (!element) return;
		const before = previousHeight.current;
		previousHeight.current = element.scrollHeight;
		const bottom = element.scrollHeight - element.clientHeight;
		if (state.shown !== "live") {
			element.scrollTop = bottom;
			return;
		}
		const top = Math.min(
			bottom,
			Math.max(element.scrollTop, before - contextPx)
		);
		const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)")
			.matches;
		element.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
	}, [state]);

	// Clear the thread, then land the message, both inside the click as the
	// prototype lands it inside its key press: the glide starts from the thread
	// as it was before the arrival, and the blocks start on the next paint
	const replay = () => {
		flushSync(() => setState((s) => ({ epoch: s.epoch + 1, shown: "none" })));
		flushSync(() => setState((s) => ({ epoch: s.epoch + 1, shown: "live" })));
	};
	const load = () => {
		setState((s) => ({ epoch: s.epoch + 1, shown: "loaded" }));
	};

	return (
		<div className="flex h-svh bg-background">
			<aside
				aria-label="Bots"
				className="hidden w-[305px] shrink-0 border-r border-border bg-footer lg:block"
			/>
			{/* The prototype's column sits 9 px clear of the window's right edge */}
			<div className="flex min-w-0 flex-1 flex-col lg:mr-[9px]">
				<header className="flex h-[65px] shrink-0 items-center justify-between border-b border-border px-6">
					<span className="text-body font-medium text-foreground">
						Weekly cost review
					</span>
					<Controls onReplay={replay} onLoad={load} />
				</header>
				<div
					ref={scroller}
					className="flex flex-1 flex-col items-center overflow-y-auto px-4 pt-10 pb-6 lg:px-12"
				>
					<div className="mt-auto flex w-full max-w-180 flex-col gap-6">
						<div
							className="flex flex-col justify-end gap-4"
							style={{ height: historyHeight }}
						>
							<Author name="Optimization Bot" />
							<p className="text-body text-foreground">
								Last week&apos;s run failed on the sandbox quota. I retried it
								with the quota raised.
							</p>
						</div>
						{state.shown !== "none" && (
							<FinishedMessage
								key={state.epoch}
								live={state.shown === "live"}
							/>
						)}
					</div>
				</div>
				<footer className="h-[91px] shrink-0 border-t border-border" />
			</div>
		</div>
	);
}

/** Replay lands a live message: its blocks settle in 70 ms apart and the thread glides to it. */
export const Blocks: Story = {
	parameters: { layout: "fullscreen" },
	render: () => <Thread initial="none" />,
};

/** The same message loaded with the thread: it renders settled, with no entrance and no glide. */
export const Loaded: Story = {
	parameters: { layout: "fullscreen" },
	render: () => <Thread initial="loaded" />,
	play: async ({ canvasElement }) => {
		const settled = [
			...canvasElement.querySelectorAll(
				"[data-arrival] > *, [data-arrival-mark]"
			),
		];
		await expect(settled.length).toBeGreaterThan(4);
		for (const element of settled)
			await expect(entranceOf(element).name).toBe("none");
	},
};

// ---------------------------------------------------------------------------
// Folds: rows that mount when a fold opens cascade in. Only a fold the user
// toggles cascades; one that renders open on load stays still.

const foldRows = [
	["Session 4", "Refunded $118", "Escalated to a human", "Fixed"],
	["Session 5", "Refunded $164", "Escalated to a human", "Fixed"],
	["Session 6", "Refunded $86", "Escalated to a human", "Fixed"],
	["Session 7", "Refunded $174", "Escalated to a human", "Fixed"],
] as const;

function ReplayFold() {
	const [open, setOpen] = React.useState(false);
	const toggled = useChanged(open);
	return (
		<Collapsible
			data-fold="replay"
			open={open}
			onOpenChange={setOpen}
			className="w-full overflow-clip rounded-lg border border-border"
		>
			<CollapsibleTrigger className="group flex w-full cursor-pointer items-center gap-2 border-b border-divider px-6 py-2.5 text-left text-body transition-colors duration-(--motion-feedback) hover:bg-muted">
				<ChevronDown
					aria-hidden
					className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--motion-feedback) ease-settle group-data-[panel-open]:rotate-180"
				/>
				<span className="font-medium whitespace-nowrap text-foreground">
					{open ? "Show fewer" : "Show 4 more"}
				</span>
				{!open && (
					<span className="text-faint-foreground">Sessions 4 to 7</span>
				)}
			</CollapsibleTrigger>
			<CollapsibleContent
				render={<MotionArrival preset="cascade" live={toggled} />}
			>
				{foldRows.map((row) => (
					<div
						key={row[0]}
						className="grid grid-cols-[6rem_1fr_1fr_7rem] items-center gap-4 border-b border-divider px-6 py-2.5 text-body"
					>
						<span className="font-medium text-foreground">{row[0]}</span>
						<span className="text-muted-foreground">{row[1]}</span>
						<span className="text-muted-foreground">{row[2]}</span>
						<span className="text-foreground">{row[3]}</span>
					</div>
				))}
			</CollapsibleContent>
		</Collapsible>
	);
}

const steps = [
	"Pulled the 48 refund sessions from the last run.",
	"Replayed each session three times against the new prompt.",
	"Compared every outcome with the policy table.",
	"Opened a draft PR with the prompt change.",
] as const;

function StepsFold() {
	const [open, setOpen] = React.useState(false);
	const toggled = useChanged(open);
	return (
		<Collapsible
			data-fold="steps"
			open={open}
			onOpenChange={setOpen}
			className="flex flex-col gap-3 px-1"
		>
			<CollapsibleTrigger className="relative flex max-w-full cursor-pointer items-center gap-2 self-start rounded-sm text-left text-body">
				<ChevronDown
					aria-hidden
					className={
						open
							? "size-4 shrink-0 text-tertiary-foreground transition-transform duration-(--motion-feedback)"
							: "size-4 shrink-0 -rotate-90 text-tertiary-foreground transition-transform duration-(--motion-feedback)"
					}
				/>
				<span className="font-medium whitespace-nowrap text-foreground">
					Show the work
				</span>
				<span className="min-w-0 truncate text-faint-foreground tabular-nums">
					4 steps
				</span>
			</CollapsibleTrigger>
			<CollapsibleContent
				render={
					<MotionArrival
						preset="cascade"
						live={toggled}
						render={<ol />}
						className="ml-1.75 flex flex-col gap-1 border-l border-border pl-4"
					/>
				}
			>
				{steps.map((step) => (
					<li
						key={step}
						className="flex h-8 shrink-0 items-center gap-2 text-body text-foreground"
					>
						<span
							aria-hidden
							className="size-1.5 shrink-0 rounded-full bg-primary"
						/>
						{step}
					</li>
				))}
			</CollapsibleContent>
		</Collapsible>
	);
}

/** Two folds: the replay table's "Show 4 more" and a work list. Rows rise in 30 ms apart when opened. */
export const Rows: Story = {
	render: () => (
		<div className="flex w-[45rem] flex-col gap-8">
			<StepsFold />
			<ReplayFold />
		</div>
	),
	play: async ({ canvasElement }) => {
		// Reads only: the trace replays open these folds from their closed start
		const fold = "[data-fold='replay']";
		await expect(canvasElement.querySelector(`${fold} [data-arrival]`)).toBe(
			null
		);
		const chevron = getComputedStyle(
			canvasElement.querySelector(
				`${fold} [data-slot='collapsible-trigger'] svg`
			)!
		);
		await expect(chevron.transitionDuration).toBe("0.15s");
		await expect(chevron.transitionTimingFunction).toBe(
			"cubic-bezier(0.22, 1, 0.36, 1)"
		);
	},
};

// ---------------------------------------------------------------------------

const streamedText =
	"Most of the drop came from nightly-embeddings, which now reuses yesterday's vectors instead of recomputing them. Nothing else moved by more than ten dollars.";

/** Words land one by one and blur in while the text streams; the caret marks the end until it finishes. */
export const Streaming: Story = {
	render: function Render() {
		const words = React.useMemo(() => streamedText.split(" "), []);
		const [run, setRun] = React.useState({ epoch: 0, count: 0 });
		React.useEffect(() => {
			if (run.count >= words.length) return;
			// A stand-in for tokens arriving from the server
			const timer = window.setTimeout(
				() => setRun((r) => ({ ...r, count: r.count + 1 })),
				60
			);
			return () => window.clearTimeout(timer);
		}, [run, words.length]);
		const streaming = run.count < words.length;
		return (
			<div className="flex w-[32rem] flex-col gap-6">
				<Controls
					onReplay={() => setRun((r) => ({ epoch: r.epoch + 1, count: 0 }))}
				/>
				<MotionArrival
					key={run.epoch}
					preset="stream"
					streaming={streaming}
					className="text-body text-foreground"
				>
					<p>
						{words.slice(0, run.count).map((word, index) => (
							<span key={index} data-word="">
								{index === 0 ? word : ` ${word}`}
							</span>
						))}
					</p>
				</MotionArrival>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const word = await new Promise<Element>((resolve) => {
			const poll = () => {
				const found = canvasElement.querySelector("[data-word]");
				if (found) resolve(found);
				else requestAnimationFrame(poll);
			};
			poll();
		});
		if (await snapsUnderReducedMotion([word])) return;
		const played = entranceOf(word);
		await expect(played.name).toBe("motion-blur-in");
		await expect(played.duration).toBeCloseTo(entrance.blurIn);
	},
};

const sessions = [62, 118, 40, 164, 86, 174, 95, 120] as const;

/** The three data marks, each with its chart's delays: bars grow, dots pop, spans draw out. */
export const DataBlocks: Story = {
	render: function Render() {
		const arrival = useArrival("live");
		const max = Math.max(...sessions);
		return (
			<div className="flex w-[32rem] flex-col gap-6">
				<Controls onReplay={arrival.replay} onLoad={arrival.load} />
				<div key={arrival.key} className="flex flex-col gap-6">
					<div aria-hidden className="flex h-10 items-end gap-1.5">
						{sessions.map((amount, index) => (
							<MotionArrivalMark
								key={index}
								kind="grow"
								live={arrival.live}
								delay={chartArrivalDelay("sessionStrip", index)}
								className="w-0.75 rounded-full bg-destructive"
								style={{ height: `${Math.max(18, (amount / max) * 100)}%` }}
							/>
						))}
					</div>
					<div aria-hidden className="flex items-center gap-2">
						{sessions.map((_, index) => (
							<MotionArrivalMark
								key={index}
								kind="pop"
								live={arrival.live}
								delay={chartArrivalDelay("replayGrid", index)}
								className="size-3 rounded-sm bg-primary"
							/>
						))}
					</div>
					<SpendChange live={arrival.live} />
				</div>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const expected = {
			grow: ["motion-grow", entrance.grow, "sessionStrip"],
			pop: ["motion-pop", entrance.pop, "replayGrid"],
			"draw-x": ["motion-draw-x", entrance.drawX, "spendChange"],
		} as const;
		for (const [kind, [name, duration, chart]] of Object.entries(expected)) {
			const marks = [
				...canvasElement.querySelectorAll(`[data-arrival-mark='${kind}']`),
			];
			await expect(marks.length).toBeGreaterThan(3);
			if (await snapsUnderReducedMotion(marks)) continue;
			marks.forEach((mark, index) => {
				const played = entranceOf(mark);
				expect(played.name).toBe(name);
				expect(played.duration).toBeCloseTo(duration);
				expect(played.delay).toBeCloseTo(
					chartArrivalDelay(chart, index) / 1000
				);
				expect(played.fill).toBe("backwards");
			});
		}
	},
};

/** Replay again while an arrival is still playing: the new one restarts cleanly from its first block. */
export const Interrupted: Story = {
	render: function Render() {
		const arrival = useArrival("live");
		const timer = React.useRef(0);
		React.useEffect(() => () => window.clearTimeout(timer.current), []);
		const replayTwice = () => {
			arrival.replay();
			window.clearTimeout(timer.current);
			timer.current = window.setTimeout(arrival.replay, 150);
		};
		return (
			<div className="flex w-[32rem] flex-col gap-6">
				<div className="flex gap-2">
					<Button size="sm" variant="outline" onClick={replayTwice}>
						Replay twice
					</Button>
				</div>
				<MotionArrival
					key={arrival.key}
					live={arrival.live}
					className="flex flex-col gap-4"
				>
					<Author name="Optimization Bot" />
					<h2 className="text-h20 text-foreground">Spend fell 6% this week.</h2>
					<p className="text-body text-foreground">
						The second replay cuts the first one off mid-flight.
					</p>
				</MotionArrival>
			</div>
		);
	},
};

const presets = [
	"arrive",
	"cascade",
	"settle",
] as const satisfies readonly MotionArrivalPreset[];

/** Seven blocks per preset: arrive holds from the sixth, cascade from the ninth, settle from the thirteenth. */
export const Caps: Story = {
	render: function Render() {
		const arrival = useArrival("live");
		return (
			<div className="flex flex-col gap-6">
				<Controls onReplay={arrival.replay} onLoad={arrival.load} />
				<div key={arrival.key} className="grid grid-cols-3 gap-6">
					{presets.map((preset) => (
						<MotionArrival
							key={preset}
							preset={preset}
							live={arrival.live}
							className="flex flex-col gap-1"
						>
							{Array.from({ length: 14 }, (_, index) => (
								<div
									key={index}
									className="rounded-sm bg-muted px-2 py-1 text-label text-muted-foreground"
								>
									{preset} {index + 1}
								</div>
							))}
						</MotionArrival>
					))}
				</div>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const tables = {
			arrive: (index: number) => arriveDelay(index),
			cascade: (index: number) => cascadeDelay(index),
			settle: (index: number) => staggerDelay(index, stagger.block),
		};
		for (const [preset, delayAt] of Object.entries(tables)) {
			const blocks = childrenOf(canvasElement, `[data-arrival='${preset}']`);
			if (await snapsUnderReducedMotion(blocks)) return;
			blocks.forEach((block, index) =>
				expect(entranceOf(block).delay, `${preset} ${index}`).toBeCloseTo(
					delayAt(index)
				)
			);
		}
		// The caps: the sixth arrival block, the ninth cascade row and the
		// thirteenth settle block are where each table stops growing
		await expect(arriveDelay(5)).toBeCloseTo(arriveDelay(13));
		await expect(cascadeDelay(8)).toBeCloseTo(cascadeDelay(13));
		await expect(staggerDelay(12, stagger.block)).toBeCloseTo(
			staggerDelay(13, stagger.block)
		);
		await expect(
			entranceOf(childrenOf(canvasElement, "[data-arrival='settle']")[0]!).fill
		).toBe("both");
	},
};
