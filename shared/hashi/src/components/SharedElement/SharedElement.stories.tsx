import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	animate,
	AnimatePresence,
	cancelFrame,
	frame,
	motion,
	MotionConfig,
	type AnimationPlaybackControls,
} from "motion/react";
import { CheckIcon } from "lucide-react";

import { MotionLabel } from "@zenml/hashi/components/MotionLabel";
import { MotionProvider } from "@zenml/hashi/components/MotionProvider";
import { Orb } from "@zenml/hashi/components/Orb";
import { captureMorph, clearMorphs, morphHoldMs } from "@zenml/hashi/lib/morph";
import {
	arriveDelay,
	cubicBezier,
	ease,
	entrance,
	morph,
	slot,
} from "@zenml/hashi/lib/motion";
import { Button } from "@zenml/hashi/primitives/button";

import { SharedElement, SharedElementGroup, useMorphIn } from "./SharedElement";

/**
 * Waits for the canvas's entrances to finish. The axe check runs right after
 * play, and on a slow runner it otherwise reads text colors mid-fade.
 */
async function entrancesFinished(root: HTMLElement) {
	await new Promise((resolve) => requestAnimationFrame(resolve));
	const entrances = root
		.getAnimations({ subtree: true })
		.filter(
			(animation) =>
				animation.playState === "running" &&
				animation.effect?.getComputedTiming().endTime !== Infinity
		);
	await Promise.race([
		Promise.allSettled(entrances.map((animation) => animation.finished)),
		new Promise((resolve) => setTimeout(resolve, 3000)),
	]);
}

const meta = {
	title: "Components/SharedElement",
	parameters: { layout: "fullscreen" },
	play: ({ canvasElement }) => entrancesFinished(canvasElement),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const reducedQuery = "(prefers-reduced-motion: reduce)";
const prefersReduced = () => window.matchMedia(reducedQuery).matches;

/**
 * Reset remounts a fixture at its start state and forgets every captured
 * box, so a replay never morphs from the previous run.
 */
function useReset() {
	const [epoch, setEpoch] = React.useState(0);
	const reset = () => {
		clearMorphs();
		setEpoch((e) => e + 1);
	};
	return { epoch, reset };
}

function ResetButton({
	onClick,
	children = "Reset",
}: {
	onClick: () => void;
	children?: React.ReactNode;
}) {
	return (
		<div className="absolute top-4 left-4 z-10">
			<Button variant="outline" onClick={onClick}>
				{children}
			</Button>
		</div>
	);
}

/**
 * Stand-in for the chat's live arrival (its own primitive comes later): each
 * child settles in on the source keyframes, 70 ms apart, after `after`
 * seconds. Loaded content and reduced motion render still.
 */
function Arrive({
	live,
	after = 0,
	className,
	children,
}: {
	live: boolean;
	after?: number;
	className?: string;
	children: React.ReactNode;
}) {
	const ref = React.useRef<HTMLDivElement>(null);
	React.useLayoutEffect(() => {
		const element = ref.current;
		if (!live || !element || prefersReduced()) return;
		const animations = Array.from(element.children, (child, index) =>
			child.animate(
				[
					{
						opacity: 0,
						filter: `blur(${entrance.blur}px)`,
						transform: `translateY(${entrance.rise}px)`,
					},
					{ opacity: 1, filter: "blur(0)", transform: "translateY(0)" },
				],
				{
					duration: entrance.arrive.duration * 1000,
					delay: arriveDelay(index, after) * 1000,
					easing: cubicBezier(ease.settle),
					fill: "backwards",
				}
			)
		);
		return () => animations.forEach((animation) => animation.cancel());
	}, [live, after]);
	return (
		<div ref={ref} className={className}>
			{children}
		</div>
	);
}

/** Content swapped in place rises 6 px and fades in; the first render stays still. */
function Swap({
	live,
	className,
	children,
	...props
}: React.ComponentProps<"div"> & { live: boolean }) {
	const ref = React.useRef<HTMLDivElement>(null);
	React.useLayoutEffect(() => {
		const element = ref.current;
		if (!live || !element || prefersReduced()) return;
		const animation = element.animate(
			[
				{ opacity: 0, transform: `translateY(${entrance.rise}px)` },
				{ opacity: 1, transform: "translateY(0)" },
			],
			{
				duration: entrance.swap * 1000,
				easing: cubicBezier(ease.settle),
				fill: "backwards",
			}
		);
		return () => animation.cancel();
	}, [live]);
	return (
		<div ref={ref} className={className} {...props}>
			{children}
		</div>
	);
}

// ---------------------------------------------------------------------------
// One-shot morphs

const sendId = "story-send";

function SentBubble({ morphFrom }: { morphFrom: string }) {
	const ref = useMorphIn<HTMLSpanElement>(morphFrom);
	return (
		<span
			ref={ref}
			role="status"
			className="flex items-center gap-2.5 rounded-lg bg-bubble py-2.5 pr-4 pl-2.5 text-sm text-foreground"
		>
			<span className="grid size-5 shrink-0 place-items-center rounded-sm bg-success text-success-foreground">
				<CheckIcon className="size-3" strokeWidth={3} />
			</span>
			<span>You sent the report</span>
		</span>
	);
}

/**
 * The control captures its box when pressed; the element that arrives for it
 * grows out of that box once. With `lateMs` the element arrives after the
 * snapshot has gone stale, so it appears settled instead.
 */
function OneShotDemo({ lateMs }: { lateMs?: number }) {
	const { epoch, reset } = useReset();
	return (
		<div className="relative min-h-80 p-4">
			<ResetButton onClick={reset} />
			<OneShotRun key={epoch} lateMs={lateMs} />
		</div>
	);
}

function OneShotRun({ lateMs }: { lateMs?: number }) {
	const sendRef = React.useRef<HTMLButtonElement>(null);
	const [sent, setSent] = React.useState(false);
	const [arrived, setArrived] = React.useState(false);
	React.useEffect(() => {
		if (!sent || lateMs === undefined) return;
		const timer = window.setTimeout(() => setArrived(true), lateMs);
		return () => window.clearTimeout(timer);
	}, [sent, lateMs]);
	const send = () => {
		captureMorph(sendId, sendRef.current);
		setSent(true);
		if (lateMs === undefined) setArrived(true);
	};
	return (
		<div className="flex w-120 flex-col items-end gap-4 pt-16">
			<p className="self-start text-sm text-muted-foreground">
				{lateMs === undefined
					? "Send grows the status out of the button."
					: `The status arrives ${lateMs} ms after Send, once the captured box is stale, so it appears without a morph.`}
			</p>
			{arrived && <SentBubble morphFrom={sendId} />}
			{!sent && (
				<Button ref={sendRef} onClick={send}>
					Send
				</Button>
			)}
		</div>
	);
}

/** Send grows the status out of the button; Reset replays it. */
export const Default: Story = {
	render: () => <OneShotDemo />,
};

/**
 * The status arrives after the captured box has gone stale
 * (`morph.freshMs`), so it appears settled instead of flying in.
 */
export const StaleSnapshot: Story = {
	render: () => <OneShotDemo lateMs={morph.freshMs + 100} />,
};

// ---------------------------------------------------------------------------
// Thread fixture: the answer and merge morphs at the reference's geometry

/**
 * Boxes in px at a 1440 × 900 viewport, copied from the reference traces, so
 * a replay compares frame for frame. The column sits where the chat column
 * does; untracked blocks keep their heights so the thread scrolls by the
 * same amounts.
 */
const thread = {
	viewport: 900,
	columnX: 508,
	columnWidth: 720,
	/** Content ends 128 px above the bottom, where the composer starts */
	bottomPad: 128,
	history: 1000,
	lead: 283,
	verdictLead: 112,
	card: { width: 718, height: 66 },
	ask: 84,
	saveGap: 13,
	save: { width: 109.53, height: 36 },
	bubble: { width: 217.36, height: 44 },
	replyHead: 140,
	decisionTop: 26,
	merge: { width: 71.05, height: 36, right: 21 },
	decisionBottom: 9,
	chip: { width: 193.05 },
	followUp: 249,
	/**
	 * The answer starts this far short of the end, as the reference does: there
	 * the follow scroll after `n` was still running when the reason was picked.
	 * Under reduced motion that scroll is instant, so it starts at the end.
	 */
	answerOffset: 106,
} as const;

const morphIds = { answer: "story-verdict-answer", merge: "story-merge" };

type Phase = "idle" | "verdict" | "answered" | "merged";

function Filler({ height, label }: { height: number; label: string }) {
	return (
		<div
			className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground"
			style={{ height }}
		>
			{label}
		</div>
	);
}

function VerdictBlock({
	live,
	reason,
	onReason,
	saveRef,
	onSave,
}: {
	live: boolean;
	reason: boolean;
	onReason: () => void;
	saveRef: React.Ref<HTMLButtonElement>;
	onSave: () => void;
}) {
	return (
		<Arrive live={live}>
			<div className="flex flex-col px-px">
				<div style={{ height: thread.verdictLead }}>
					<p className="text-sm font-medium">Session 8 needs your verdict</p>
				</div>
				<div
					data-trace="card"
					role="radiogroup"
					aria-label="Was the agent right?"
					className="flex items-center gap-2 rounded-lg border border-border px-4"
					style={thread.card}
				>
					<Button variant="outline" role="radio" aria-checked="false">
						Yes
					</Button>
					<Button variant="outline" role="radio" aria-checked="true">
						No
					</Button>
				</div>
				<div
					data-trace="ask"
					className="flex items-center gap-2 px-4"
					style={{ height: thread.ask }}
				>
					<Button variant="outline" aria-pressed={reason} onClick={onReason}>
						Should have escalated
					</Button>
				</div>
				<div
					className="flex justify-end pr-6"
					style={{ paddingTop: thread.saveGap }}
				>
					<Button
						ref={saveRef}
						data-trace="save"
						onClick={onSave}
						style={thread.save}
					>
						Save verdict
					</Button>
				</div>
			</div>
		</Arrive>
	);
}

function AnswerBubble({ live }: { live: boolean }) {
	const ref = useMorphIn<HTMLDivElement>(live ? morphIds.answer : undefined);
	return (
		<div data-trace="bubbleWrap" className="flex justify-end">
			<div ref={ref} className="flex flex-col items-end gap-1">
				<span className="pr-1 text-xs leading-4 text-muted-foreground">
					Session 8
				</span>
				<div
					data-trace="bubble"
					className="rounded-lg bg-bubble px-4 py-3"
					style={thread.bubble}
				>
					<p className="text-sm">No, it should have escalated</p>
				</div>
			</div>
		</div>
	);
}

function MergedChip({ live }: { live: boolean }) {
	const ref = useMorphIn<HTMLSpanElement>(live ? morphIds.merge : undefined);
	return (
		<div className="flex justify-end">
			<span
				ref={ref}
				data-trace="chip"
				role="status"
				className="flex items-center gap-2.5 rounded-lg bg-bubble py-2.5 pr-4 pl-2.5 text-sm text-foreground"
				style={thread.chip}
			>
				<span className="grid size-5 shrink-0 place-items-center rounded-sm bg-success text-success-foreground">
					<CheckIcon className="size-3" strokeWidth={3} />
				</span>
				<span>You merged PR #412</span>
			</span>
		</div>
	);
}

/**
 * A thread at the chat's geometry. `n` opens the verdict card and the thread
 * follows it down; Save verdict grows the answer out of the button; Merge
 * grows the merged chip out of the Merge button. The reply after each morph
 * holds back by `morphHoldMs`.
 */
function ThreadFixture({
	start,
	header = false,
}: {
	start: Phase;
	header?: boolean;
}) {
	const { epoch, reset } = useReset();
	return (
		<main className="relative h-[900px] w-[1440px] overflow-hidden">
			<ResetButton onClick={reset} />
			<ThreadRun key={epoch} start={start} header={header} />
		</main>
	);
}

const pill =
	"bg-muted text-label text-muted-foreground h-5.5 px-2 font-medium transition-colors duration-(--motion-feedback)";

/** The chat header at the source's geometry: the bot's live orb, the title and the status pill */
function ChatHeader({ merged }: { merged: boolean }) {
	return (
		<header className="absolute inset-x-0 top-0 z-10 flex h-[73px] items-center gap-2.5 bg-background pl-[353px]">
			<Orb
				hue="sage"
				state={merged ? "success" : "default"}
				size={24}
				animated
			/>
			<h1 className="text-body font-medium text-foreground">
				Refunds after a failed policy lookup
			</h1>
			<MotionLabel label={merged ? "Done" : "Needs you"} className={pill} />
		</header>
	);
}

function ThreadRun({ start, header }: { start: Phase; header: boolean }) {
	const [phase, setPhase] = React.useState(start);
	const [live, setLive] = React.useState(false);
	const [reason, setReason] = React.useState(start !== "idle");
	const scrollerRef = React.useRef<HTMLElement>(null);
	const saveRef = React.useRef<HTMLButtonElement>(null);
	const mergeRef = React.useRef<HTMLButtonElement>(null);

	const end = () => {
		const scroller = scrollerRef.current;
		return scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
	};

	React.useLayoutEffect(() => {
		const scroller = scrollerRef.current;
		if (!scroller) return;
		const short =
			start === "verdict" && !prefersReduced() ? thread.answerOffset : 0;
		scroller.scrollTop = end() - short;
	}, [start]);

	// The thread follows new content down. It runs after the arriving element
	// has measured itself, as a parent's layout effect does in the chat.
	React.useLayoutEffect(() => {
		const scroller = scrollerRef.current;
		if (!live || !scroller) return;
		const reduced = prefersReduced();
		if (phase === "answered" || (phase === "merged" && reduced)) {
			scroller.scrollTop = end();
			return;
		}
		if (phase === "verdict") {
			scroller.scrollTo({ top: end(), behavior: reduced ? "auto" : "smooth" });
			return;
		}
		if (phase === "merged") {
			const timer = window.setTimeout(
				() => scroller.scrollTo({ top: end(), behavior: "smooth" }),
				morphHoldMs
			);
			return () => window.clearTimeout(timer);
		}
	}, [phase, live]);

	React.useEffect(() => {
		if (phase !== "idle") return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "n" || event.metaKey || event.ctrlKey) return;
			setLive(true);
			setPhase("verdict");
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [phase]);

	const save = () => {
		captureMorph(morphIds.answer, saveRef.current);
		setLive(true);
		setPhase("answered");
	};
	const merge = () => {
		captureMorph(morphIds.merge, mergeRef.current);
		setLive(true);
		setPhase("merged");
	};

	const answered = phase === "answered" || phase === "merged";
	return (
		<>
			{header && <ChatHeader merged={phase === "merged"} />}
			<section
				ref={scrollerRef}
				aria-label="Thread"
				tabIndex={0}
				className="absolute inset-x-0 top-0 overflow-y-auto outline-none"
				style={{ height: thread.viewport }}
			>
				<div
					className="flex flex-col gap-6"
					style={{
						marginLeft: thread.columnX,
						width: thread.columnWidth,
						paddingBottom: thread.bottomPad,
					}}
				>
					<Filler height={thread.history} label="Earlier messages" />
					{phase !== "idle" && (
						<Arrive live={live && phase === "verdict"}>
							<Filler height={thread.lead} label="Session 8 replay" />
						</Arrive>
					)}
					{phase === "verdict" && (
						<VerdictBlock
							live={live}
							reason={reason}
							onReason={() => setReason(true)}
							saveRef={saveRef}
							onSave={save}
						/>
					)}
					{answered && <AnswerBubble live={live && phase === "answered"} />}
					{answered && (
						<Arrive
							live={live && phase === "answered"}
							after={morphHoldMs / 1000}
							className="flex flex-col gap-3"
						>
							<div className="h-5 text-sm font-medium">Agent</div>
							<p className="text-sm" style={{ height: 52 }}>
								Thanks. I will escalate cases like this one from now on.
							</p>
							<Filler height={44} label="Learned" />
							{phase === "answered" && (
								<div
									className="flex justify-end"
									style={{
										paddingTop: thread.decisionTop,
										paddingBottom: thread.decisionBottom,
										paddingRight: thread.merge.right,
									}}
								>
									<Button
										ref={mergeRef}
										data-trace="merge"
										onClick={merge}
										style={thread.merge}
									>
										Merge
									</Button>
								</div>
							)}
						</Arrive>
					)}
					{phase === "merged" && <MergedChip live={live} />}
					{phase === "merged" && (
						<Arrive live={live} after={morphHoldMs / 1000}>
							<Filler height={thread.followUp} label="Merge receipt" />
						</Arrive>
					)}
				</div>
			</section>
		</>
	);
}

/** `n` opens the verdict card; the thread follows it down. */
export const OneShot: Story = {
	render: () => <ThreadFixture start="idle" />,
};

/** Save verdict grows the answer bubble out of the button. */
export const OneShotAnswer: Story = {
	render: () => <ThreadFixture start="verdict" />,
};

/**
 * Merge grows the merged chip out of the button, floods the bot's orb to
 * success and relabels the status pill. Replays the `merge-chip` trace.
 */
export const OneShotMerge: Story = {
	// The chat screen mounts MotionProvider, so the orb's eyes jump under reduced motion as in the source
	render: () => (
		<MotionProvider>
			<ThreadFixture start="answered" header />
		</MotionProvider>
	),
};

// ---------------------------------------------------------------------------
// Selection fixture: a highlight that glides between rows (layoutId)

const drawer = {
	columnX: { closed: 508, open: 168 },
	listTop: { closed: 190, open: -116 },
	rowInset: 28,
	railInset: 11,
	rowWidth: 688,
	slot: { x: 991, y: 9, width: 440, height: 882 },
	header: 90,
	tabs: 32,
	/** Where the step position's full value sits for assistive tech */
	position: { x: 19, y: 21 },
	composer: { y: 809, height: 58 },
} as const;

type Row =
	| { kind: "step"; title: string }
	| { kind: "judgment"; title: string; detail?: string };

const rows: readonly Row[] = [
	{ kind: "step", title: "Read 8 failed sessions" },
	{
		kind: "judgment",
		title: "Chose escalate over retry",
		detail: "Retrying would have repeated the same refund",
	},
	{ kind: "step", title: "Changed the fallback in agent.py" },
	{ kind: "step", title: "Replayed 48 sessions, 3 runs each" },
	{ kind: "judgment", title: "Left Session 8 for you instead of deciding" },
	{ kind: "step", title: "Opened draft PR #412" },
];

/** Opens the drawer with a 24 px shift and a fade; the width never animates. */
const slotMotion = {
	initial: { opacity: 0, x: slot.offset },
	exit: {
		opacity: 0,
		x: slot.offset,
		transition: { duration: slot.exit, ease: ease.settle },
	},
};

/**
 * The drawer slot. Its entrance starts in the next frame's read step, which is
 * where the chat's heavier render puts it (see `useMorphIn`); a light story
 * would otherwise open the slide partway through. Keyframes are explicit, so
 * nothing waits on a read.
 */
function Slot({
	style,
	children,
}: {
	style: React.CSSProperties;
	children: React.ReactNode;
}) {
	const ref = React.useRef<HTMLDivElement>(null);
	React.useLayoutEffect(() => {
		const element = ref.current;
		if (!element) return;
		let control: AnimationPlaybackControls | undefined;
		const start = () => {
			control = animate(
				element,
				{ opacity: [0, 1], x: [slot.offset, 0] },
				{ duration: slot.enter, ease: ease.settle }
			);
		};
		frame.read(start);
		return () => {
			cancelFrame(start);
			control?.stop();
		};
	}, []);
	return (
		<motion.div
			ref={ref}
			data-trace="slot"
			className="absolute"
			style={style}
			{...slotMotion}
		>
			{children}
		</motion.div>
	);
}

function WorkRow({
	row,
	index,
	active,
	onSelect,
}: {
	row: Row;
	index: number;
	active: boolean;
	onSelect: (index: number) => void;
}) {
	const detail = row.kind === "judgment" ? row.detail : undefined;
	// A judgment with detail marks itself active with its own frame, not the highlight
	const highlight = active && !detail && (
		<SharedElement
			layoutId="work-active"
			className="absolute inset-0 -z-10 rounded-sm bg-selected"
		/>
	);
	return (
		<li>
			<button
				type="button"
				data-trace="row"
				aria-current={active || undefined}
				aria-label={`Open step: ${row.title}`}
				onClick={() => onSelect(index)}
				// Kaizen's secondary is the source's subtle (#fbfaf7); the source
				// hovers only inactive rows without detail
				className={
					detail
						? "flex w-full flex-col gap-2.5 rounded-sm border border-border px-6 py-2.5 text-left text-sm"
						: active
							? "relative isolate flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-left text-sm"
							: "relative isolate flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-secondary"
				}
				style={{
					width: drawer.rowWidth,
					marginLeft:
						row.kind === "judgment" ? drawer.railInset : drawer.rowInset,
					height: detail ? 124 : 32,
				}}
			>
				{highlight}
				<span className={active ? "font-medium" : "text-muted-foreground"}>
					{row.title}
				</span>
				{detail && <span className="text-muted-foreground">{detail}</span>}
			</button>
		</li>
	);
}

/**
 * A work list beside a step drawer at the chat's geometry. Opening a row
 * pushes the column over at once and slides the drawer in; the highlight
 * lands on the row without gliding (nothing was active), then glides between
 * rows as the selection moves and retargets if it moves again mid-flight.
 */
function SelectionFixture({
	start,
	replay,
}: {
	start: number | null;
	/** Moves the selection twice, 60 ms apart, to show a retarget */
	replay?: readonly [number, number];
}) {
	const { epoch, reset } = useReset();
	const [script, setScript] = React.useState(0);
	return (
		<div className="relative h-[900px] w-[1440px] overflow-hidden">
			<ResetButton
				onClick={() => {
					reset();
					if (replay) setScript((s) => s + 1);
				}}
			>
				{replay ? "Replay" : "Reset"}
			</ResetButton>
			<MotionConfig reducedMotion="user">
				<SharedElementGroup scope={`selection-${epoch}`}>
					<SelectionRun
						key={epoch}
						start={start}
						script={script > 0 ? replay : undefined}
					/>
				</SharedElementGroup>
			</MotionConfig>
		</div>
	);
}

function SelectionRun({
	start,
	script,
}: {
	start: number | null;
	script?: readonly [number, number];
}) {
	const [active, setActive] = React.useState(start);
	const [changed, setChanged] = React.useState(false);
	const select = (index: number) => {
		setChanged(active !== null);
		setActive(index);
	};
	React.useEffect(() => {
		if (!script) return;
		let second = 0;
		const first = window.setTimeout(() => {
			setChanged(true);
			setActive(script[0]);
			second = window.setTimeout(() => setActive(script[1]), 60);
		}, 400);
		return () => {
			window.clearTimeout(first);
			window.clearTimeout(second);
		};
	}, [script]);
	const open = active !== null;
	const columnX = open ? drawer.columnX.open : drawer.columnX.closed;
	const listTop = start === null ? drawer.listTop.closed : drawer.listTop.open;
	const current = active === null ? null : rows[active];
	return (
		<>
			<div className="absolute" style={{ left: columnX, top: listTop }}>
				<ol className="flex flex-col gap-0.5">
					{rows.map((row, index) => (
						<WorkRow
							key={row.title}
							row={row}
							index={index}
							active={active === index}
							onSelect={select}
						/>
					))}
				</ol>
			</div>
			<div
				data-trace="composer"
				className="absolute rounded-lg border border-border bg-background px-4 py-3 text-sm"
				style={{
					left: columnX,
					top: drawer.composer.y,
					width: 720,
					height: drawer.composer.height,
				}}
			>
				Reply
			</div>
			<AnimatePresence initial={false}>
				{current && active !== null && (
					<Slot
						key="slot"
						style={{
							left: drawer.slot.x,
							top: drawer.slot.y,
							width: drawer.slot.width,
							height: drawer.slot.height,
						}}
					>
						<section
							data-trace="drawer"
							aria-label={`Step ${active + 1}`}
							className="flex h-full flex-col border-l border-border bg-background"
						>
							<header
								data-trace="header"
								className="relative flex shrink-0 items-start justify-between gap-2 p-4"
								style={{ height: drawer.header }}
							>
								<span
									data-trace="roll"
									className="absolute size-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]"
									style={{ left: drawer.position.x, top: drawer.position.y }}
								>
									{`Step ${active + 1} of ${rows.length}`}
								</span>
								<span aria-hidden className="text-sm font-medium tabular-nums">
									{active + 1} / {rows.length}
								</span>
								<div className="flex gap-2">
									<Button
										variant="outline"
										size="sm"
										disabled={active === 0}
										onClick={() => select(active - 1)}
									>
										Previous step
									</Button>
									<Button
										variant="outline"
										size="sm"
										disabled={active === rows.length - 1}
										onClick={() => select(active + 1)}
									>
										Next step
									</Button>
								</div>
							</header>
							<div className="shrink-0" style={{ height: drawer.tabs }} />
							<Swap
								key={active}
								live={changed}
								data-trace="body"
								className="min-h-0 flex-1 px-4 text-sm"
							>
								{current.title}
							</Swap>
						</section>
					</Slot>
				)}
			</AnimatePresence>
		</>
	);
}

/** Opening a row pushes the column and slides the drawer in; the highlight lands without gliding. */
export const Selection: Story = {
	render: () => <SelectionFixture start={null} />,
};

/** Previous step moves to a judgment that frames itself, so the highlight leaves; the body swaps. */
export const SelectionNext: Story = {
	render: () => <SelectionFixture start={2} />,
};

/** Replay moves the selection twice, 60 ms apart: the highlight retargets mid-flight without restarting. */
export const Interrupted: Story = {
	render: () => <SelectionFixture start={2} replay={[3, 5]} />,
};
