import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RotateCcw, Zap } from "lucide-react";

import {
	keepVisible,
	glideViewport,
	panelSize,
	contentMin,
	useElementWidth,
	type Viewport,
} from "@zenml/hashi/lib/layout-motion";
import { Button } from "@zenml/hashi/primitives/button";
import { IconButton } from "@zenml/hashi/primitives/icon-button";
import { Input } from "@zenml/hashi/primitives/input";

import {
	PushLayout,
	PushLayoutContent,
	PushLayoutSide,
	PushLayoutSlot,
} from "./PushLayout";

const meta = {
	title: "Components/PushLayout",
	component: PushLayout,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PushLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

// The fixtures below are sized like the reference screens at 1440 × 900 (a 64 px rail, an 8 px frame), so their
// boxes line up with the recorded traces. Reset remounts a fixture in its starting state; the real interaction
// (a click, Escape, a drag) is the trigger.

function Frame({
	onReset,
	extra,
	children,
}: {
	onReset(): void;
	extra?: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<div className="flex h-dvh w-full bg-background">
			<nav
				aria-label="Replay"
				className="flex w-16 shrink-0 flex-col items-center justify-end gap-2 pb-4"
			>
				{extra}
				<IconButton
					icon={<RotateCcw />}
					label="Reset"
					tooltipSide="right"
					onClick={onReset}
				/>
			</nav>
			<div className="flex min-w-0 flex-1 py-2 pr-2">{children}</div>
		</div>
	);
}

function useEpoch() {
	const [epoch, setEpoch] = React.useState(0);
	return { epoch, reset: () => setEpoch((n) => n + 1) };
}

function useEscape(active: boolean, onEscape: () => void) {
	React.useEffect(() => {
		if (!active) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== "Escape" || event.defaultPrevented) return;
			event.preventDefault();
			onEscape();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [active, onEscape]);
}

const bots = ["Refunds", "Churn scoring", "Weekly digest", "Invoice audit"];

function BotsList() {
	return (
		<ul className="flex flex-col gap-1 p-3">
			{bots.map((bot) => (
				<li key={bot} className="truncate rounded-sm px-2 py-1.5 text-body">
					{bot}
				</li>
			))}
		</ul>
	);
}

function Side({
	open,
	room,
	slot,
}: {
	open: boolean;
	room: number;
	slot: number;
}) {
	const [width, setWidth] = React.useState<number>(panelSize.side.initial);
	const [hidden, setHidden] = React.useState(false);
	return (
		<PushLayoutSide
			open={open && !hidden}
			width={width}
			max={Math.min(panelSize.side.max, room - contentMin - slot)}
			onResize={setWidth}
			onCollapse={() => setHidden(true)}
			resizeLabel="Resize bots panel"
		>
			<BotsList />
		</PushLayoutSide>
	);
}

// ---------------------------------------------------------------------------
// Right slot: a drawer opens from a thread row and closes with Escape. The bots
// panel steps aside while a drawer is open.
// ---------------------------------------------------------------------------

function DrawerFixture({
	defaultOpen,
	defaultWidth = panelSize.slot.initial,
}: {
	defaultOpen: boolean;
	defaultWidth?: number;
}) {
	const [open, setOpen] = React.useState(defaultOpen);
	const [width, setWidth] = React.useState(defaultWidth);
	const [ref, room] = useElementWidth<HTMLDivElement>();
	const close = React.useCallback(() => setOpen(false), []);
	useEscape(open, close);
	const sideWidth = open ? 0 : panelSize.side.initial;
	return (
		<PushLayout ref={ref} className="rounded-lg border bg-card">
			<Side open={!open} room={room} slot={open ? width : 0} />
			<PushLayoutContent className="items-center overflow-hidden">
				<div className="flex min-h-0 w-180 flex-1 flex-col justify-end pb-6">
					<div data-fixture="thread" className="flex w-180 shrink-0 flex-col">
						{open && (
							<p className="h-76.5 shrink-0 px-7 text-body text-muted-foreground">
								Load customers read 48,210 rows from the warehouse and dropped
								12 duplicates before scoring.
							</p>
						)}
						<p className="h-181 shrink-0 px-7 text-body text-muted-foreground">
							The refunds bot found three duplicate charges on the March
							invoices and needs a decision before it retries the run.
						</p>
						{/* Raw buttons here and below are fixture content copied from the prototype screens, not story chrome, so they are not Button. */}
						<button
							type="button"
							data-fixture="row"
							aria-current={open ? "step" : undefined}
							onClick={() => setOpen(true)}
							className="relative isolate ml-7 flex h-8 w-172 shrink-0 items-center rounded-sm px-2 text-left text-body"
						>
							{open && (
								<span
									data-fixture="glide"
									className="absolute inset-0 -z-10 rounded-sm bg-muted"
								/>
							)}
							<span>Open step: Load customers</span>
						</button>
						<p className="h-140.75 shrink-0 px-7 text-body text-muted-foreground">
							Score customers and Write report wait on this step.
						</p>
					</div>
				</div>
				<div
					data-fixture="composer"
					className="mb-6 flex h-14.5 w-180 shrink-0 items-center rounded-lg border px-4 text-body text-muted-foreground"
				>
					Reply to the refunds bot
				</div>
			</PushLayoutContent>
			<PushLayoutSlot
				open={open}
				room={room - (open ? 0 : sideWidth)}
				width={width}
				onResize={setWidth}
				onCollapse={close}
				resizeLabel="Resize panel"
			>
				<section
					aria-label="Step: Load customers"
					data-fixture="drawer"
					className="flex min-h-0 flex-1 flex-col gap-2 border-l p-4"
				>
					<h2 className="text-title">Load customers</h2>
					<p className="text-body text-muted-foreground">
						Finished in 42 s. 48,210 rows read.
					</p>
					<Button variant="outline" className="self-start" onClick={close}>
						Close
					</Button>
				</section>
			</PushLayoutSlot>
		</PushLayout>
	);
}

type DrawerArgs = { defaultOpen: boolean; defaultWidth: number };

/** A drawer already open; Escape closes it and the bots panel returns. */
export const Default: StoryObj<DrawerArgs> = {
	args: { defaultOpen: true, defaultWidth: panelSize.slot.initial },
	argTypes: {
		defaultWidth: {
			control: {
				type: "range",
				min: panelSize.slot.min,
				max: panelSize.slot.max,
				step: 8,
			},
		},
	},
	render: function Render(args) {
		const { epoch, reset } = useEpoch();
		return (
			<Frame onReset={reset}>
				{/* Changing an arg remounts the fixture in its new starting state, like Reset */}
				<DrawerFixture
					key={`${epoch}-${args.defaultOpen}-${args.defaultWidth}`}
					{...args}
				/>
			</Frame>
		);
	},
};

/** Opening a step pushes the thread aside: the content reflows at once, the drawer fades in from 24 px. */
export const RightPanel: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		return (
			<Frame onReset={reset}>
				<DrawerFixture key={epoch} defaultOpen={false} />
			</Frame>
		);
	},
};

/** Too little room to push: the drawer takes over the whole column, as on a phone. */
export const Narrow: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		return (
			<div className="w-100">
				<Frame onReset={reset}>
					<DrawerFixture key={epoch} defaultOpen={false} />
				</Frame>
			</div>
		);
	},
};

/** Opens a drawer and closes it 60 ms later, mid-entrance; the exit starts from where the entrance stopped. */
export const Interrupted: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		const [toggles, setToggles] = React.useState(0);
		return (
			<Frame
				onReset={reset}
				extra={
					<IconButton
						icon={<Zap />}
						label="Open and close"
						tooltipSide="right"
						onClick={() => setToggles((n) => n + 1)}
					/>
				}
			>
				<InterruptedFixture key={epoch} toggles={toggles} />
			</Frame>
		);
	},
};

function InterruptedFixture({ toggles }: { toggles: number }) {
	const [open, setOpen] = React.useState(false);
	const [ref, room] = useElementWidth<HTMLDivElement>();
	// Each toggle opens the slot, and a timer closes it 60ms later
	const [opened, setOpened] = React.useState(toggles);
	if (opened !== toggles) {
		setOpened(toggles);
		setOpen(true);
	}
	React.useEffect(() => {
		if (toggles === 0) return;
		const timer = window.setTimeout(() => setOpen(false), 60);
		return () => window.clearTimeout(timer);
	}, [toggles]);
	return (
		<PushLayout ref={ref} className="rounded-lg border bg-card">
			<PushLayoutContent className="items-center justify-center">
				<p className="text-body text-muted-foreground">
					The thread takes the released width at once.
				</p>
			</PushLayoutContent>
			<PushLayoutSlot
				open={open}
				room={room}
				width={panelSize.slot.initial}
				onResize={() => {}}
				onCollapse={() => setOpen(false)}
				resizeLabel="Resize panel"
			>
				<section
					aria-label="Session 8"
					data-fixture="drawer"
					className="flex min-h-0 flex-1 flex-col border-l p-4"
				>
					<h2 className="text-title">Session 8</h2>
				</section>
			</PushLayoutSlot>
		</PushLayout>
	);
}

// ---------------------------------------------------------------------------
// Left side: Home opens a chat, and the bots panel fades in beside it.
// ---------------------------------------------------------------------------

// The chat screen's own fade, a CSS animation like the prototype's, which reduced motion skips
function ChatScreen() {
	return (
		<div
			data-fixture="screen"
			className="relative flex min-w-0 flex-1 animate-in flex-col duration-(--motion-fade) ease-settle fade-in motion-reduce:animate-none"
		>
			<header className="flex h-13.75 shrink-0 items-center px-12">
				<span
					data-fixture="chat-orb"
					className="size-6 shrink-0 rounded-full bg-primary"
				/>
				<h1
					data-fixture="title"
					className="ml-2.5 h-5 shrink-0 truncate text-body"
					style={{ width: 223.78 }}
				>
					Refunds: duplicate charges
				</h1>
				<span
					data-fixture="pill"
					className="ml-2 flex h-5.5 shrink-0 items-center justify-center rounded-full bg-muted text-label"
					style={{ width: 60.11 }}
				>
					Found
				</span>
			</header>
		</div>
	);
}

function HomeFixture() {
	const [chat, setChat] = React.useState(false);
	const [ref, room] = useElementWidth<HTMLDivElement>();
	return (
		<PushLayout ref={ref} className="rounded-lg border bg-card">
			<Side open={chat} room={room} slot={0} />
			{chat ? (
				<ChatScreen />
			) : (
				<PushLayoutContent data-fixture="screen" className="items-center pt-16">
					<h1 data-fixture="title" className="h-8 w-190 shrink-0 text-h24">
						Good morning
					</h1>
					<article className="mt-25 flex w-190 shrink-0 items-start gap-3 rounded-lg border p-6">
						<span
							data-fixture="home-orb"
							className="size-6 shrink-0 rounded-full bg-primary"
						/>
						<p className="flex-1 text-body">
							The refunds bot found three duplicate charges.
						</p>
						<Button onClick={() => setChat(true)}>Open chat</Button>
					</article>
				</PushLayoutContent>
			)}
		</PushLayout>
	);
}

export const LeftPanel: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		return (
			<Frame onReset={reset}>
				<HomeFixture key={epoch} />
			</Frame>
		);
	},
};

// ---------------------------------------------------------------------------
// Form: New bot opens a form in the slot; Cancel closes it.
// ---------------------------------------------------------------------------

function FormFixture() {
	const [open, setOpen] = React.useState(false);
	const [width, setWidth] = React.useState<number>(panelSize.slot.initial);
	const [ref, room] = useElementWidth<HTMLDivElement>();
	const close = React.useCallback(() => setOpen(false), []);
	useEscape(open, close);
	return (
		<PushLayout ref={ref} className="rounded-lg border bg-card">
			<PushLayoutContent className="items-center pt-22">
				<ul
					data-fixture="grid"
					className="grid h-114.5 w-180 grid-cols-2 gap-3"
				>
					<li className="flex">
						<button
							type="button"
							onClick={() => setOpen(true)}
							className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed text-body"
						>
							New bot
						</button>
					</li>
					{bots.map((bot) => (
						<li key={bot} className="rounded-lg border p-4 text-body">
							{bot}
						</li>
					))}
				</ul>
			</PushLayoutContent>
			<PushLayoutSlot
				open={open}
				room={room}
				width={width}
				onResize={setWidth}
				onCollapse={close}
				resizeLabel="Resize panel"
				ground="card"
			>
				<form
					data-fixture="form"
					aria-label="New bot"
					className="flex min-h-0 flex-1 flex-col gap-4 border-l p-4"
					onSubmit={(event) => {
						event.preventDefault();
						close();
					}}
				>
					<h2 className="text-title">New bot</h2>
					{/* The name field takes focus as the form opens, as the prototype's does */}
					<Input aria-label="Bot name" placeholder="Name" autoFocus />
					<div className="mt-auto flex justify-end gap-2">
						<Button type="button" variant="outline" onClick={close}>
							Cancel
						</Button>
						<Button type="submit">Create bot</Button>
					</div>
				</form>
			</PushLayoutSlot>
		</PushLayout>
	);
}

export const Form: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		return (
			<Frame onReset={reset}>
				<FormFixture key={epoch} />
			</Frame>
		);
	},
};

// ---------------------------------------------------------------------------
// Resize and hide: drag the outputs panel's edge to resize it; drag it past its
// minimum to hide it.
// ---------------------------------------------------------------------------

function ResizeFixture() {
	const [open, setOpen] = React.useState(true);
	const [width, setWidth] = React.useState<number>(panelSize.slot.initial);
	const [ref, main] = useElementWidth<HTMLDivElement>();
	const room = main - panelSize.side.initial;
	// A chat opens scrolled to its end and keeps that offset while it rewraps:
	// a taller thread grows downward from a fixed top, a shorter one sits on the
	// bottom. The first scroll waits for the measured width, so the panel is in.
	const scroller = React.useRef<HTMLDivElement>(null);
	const scrolled = React.useRef(false);
	React.useLayoutEffect(() => {
		const el = scroller.current;
		if (!el || !main || scrolled.current) return;
		el.scrollTop = el.scrollHeight;
		scrolled.current = true;
	}, [main]);
	return (
		<PushLayout ref={ref} className="rounded-lg border bg-card">
			<Side open room={main} slot={open ? width : 0} />
			<PushLayoutContent className="items-center overflow-hidden px-12">
				<div
					ref={scroller}
					className="flex min-h-0 w-full flex-1 flex-col overflow-hidden"
				>
					<div className="flex min-h-full w-full shrink-0 flex-col items-center justify-end">
						{/* Two wrapping rows, so the thread's height follows its width like text does */}
						<div
							data-fixture="thread"
							className="flex w-full max-w-180 shrink-0 flex-col"
						>
							<p className="h-109 shrink-0 text-body text-muted-foreground">
								The churn model finished its run. Outputs are on the right.
							</p>
							<div className="flex flex-wrap">
								<div className="h-41 w-90 rounded-lg border bg-secondary" />
								<div className="h-41 w-90 rounded-lg border bg-secondary" />
							</div>
							<div className="flex flex-wrap text-body">
								<span className="h-7 w-70.25">churn_scores.parquet</span>
								<span className="h-7 w-70.25">feature_importance.png</span>
							</div>
						</div>
					</div>
				</div>
				<div className="my-6 flex h-15 w-full max-w-180 shrink-0 items-center rounded-lg border px-4 text-body text-muted-foreground">
					Reply to the churn bot
				</div>
			</PushLayoutContent>
			<PushLayoutSlot
				open={open}
				room={room}
				width={width}
				onResize={setWidth}
				onCollapse={() => setOpen(false)}
				resizeLabel="Resize panel"
			>
				<section
					aria-label="Outputs"
					data-fixture="panel"
					className="flex min-h-0 flex-1 flex-col gap-2 border-l p-4"
				>
					<h2 className="text-title">Outputs</h2>
					<p className="text-body text-muted-foreground">
						Drag the edge to resize; drag it past the minimum to hide.
					</p>
				</section>
			</PushLayoutSlot>
		</PushLayout>
	);
}

export const ResizeAndHide: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		return (
			<Frame onReset={reset}>
				<ResizeFixture key={epoch} />
			</Frame>
		);
	},
};

// ---------------------------------------------------------------------------
// Canvas: opening a step narrows the canvas, so the graph glides to bring the
// step to the middle; closing glides it back. Zoom never changes.
// ---------------------------------------------------------------------------

const steps = [
	{ name: "load_customers", x: 13, y: 13, width: 238, height: 40 },
	{ name: "score_customers", x: 13, y: 205, width: 238, height: 75 },
];

function CanvasFixture() {
	const [open, setOpen] = React.useState<string | null>(null);
	const [ref, room] = useElementWidth<HTMLDivElement>();
	const [canvasRef, canvasWidth] = useElementWidth<HTMLDivElement>();
	const [viewport, setViewport] = React.useState<Viewport | null>(null);
	// The first measured width centres the first step; later widths leave it be
	if (!viewport && canvasWidth !== 0) {
		const first = steps[0];
		setViewport({
			x: canvasWidth / 2 - (first.x + first.width / 2),
			y: 128.5,
			zoom: 1,
		});
	}
	const readViewport = React.useEffectEvent(() => viewport);
	const [last, setLast] = React.useState<string | null>(null);
	if (open && open !== last) setLast(open);
	const close = React.useCallback(() => setOpen(null), []);
	useEscape(open !== null, close);
	const height = 605;

	// The open step stays in view; with none open, the last one settles back to the middle of the wider canvas
	React.useEffect(() => {
		if (canvasWidth === 0) return;
		const size = { width: canvasWidth, height };
		const from = readViewport();
		if (!from) return;
		const name = open ?? last;
		const node = steps.find((step) => step.name === name);
		if (!node) return;
		const to = keepVisible(node, from, size);
		if (!to) return;
		return glideViewport(from, to, setViewport);
	}, [open, last, canvasWidth]);

	return (
		<PushLayout ref={ref} className="rounded-lg border bg-card">
			<PushLayoutContent>
				<div className="flex h-69.25 shrink-0 flex-col gap-1 border-b p-6">
					<h1 className="text-h20">churn_scoring #88</h1>
					<p className="text-body text-muted-foreground">
						Open a step to see it beside the graph.
					</p>
				</div>
				<div
					ref={canvasRef}
					data-fixture="canvas"
					className="relative h-151.25 w-full shrink-0 overflow-hidden bg-secondary"
				>
					{viewport && (
						<div
							data-fixture="viewport"
							className="absolute inset-0 origin-top-left"
							style={{
								transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
							}}
						>
							{steps.map((step) => (
								<button
									key={step.name}
									type="button"
									aria-label={`Open step ${step.name}`}
									onClick={() => setOpen(step.name)}
									className="absolute flex items-center rounded-lg border bg-card px-3 font-mono text-body"
									style={{
										left: step.x,
										top: step.y,
										width: step.width,
										height: step.height,
									}}
								>
									{step.name}
								</button>
							))}
						</div>
					)}
				</div>
			</PushLayoutContent>
			<PushLayoutSlot
				open={open !== null}
				room={room}
				width={panelSize.slot.initial}
				onResize={() => {}}
				onCollapse={close}
				resizeLabel="Resize panel"
			>
				<section
					aria-label={`Step ${open ?? last ?? ""}`}
					data-fixture="drawer"
					className="flex min-h-0 flex-1 flex-col gap-2 border-l p-4"
				>
					<h2 className="font-mono text-title">{open}</h2>
				</section>
			</PushLayoutSlot>
		</PushLayout>
	);
}

export const Canvas: Story = {
	render: function Render() {
		const { epoch, reset } = useEpoch();
		return (
			<Frame onReset={reset}>
				<CanvasFixture key={epoch} />
			</Frame>
		);
	},
};
