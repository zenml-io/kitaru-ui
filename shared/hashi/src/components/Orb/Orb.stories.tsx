/// <reference types="vite/client" />
import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "@zenml/hashi/primitives/button";

import { ORB_HUES, Orb, type OrbHue, type OrbState } from "./Orb";

const hues = ORB_HUES;
// The hues the prototype exported SVGs for; ochre and stone came later
const exportedHues: OrbHue[] = ["sage", "cyan", "teal", "dusk", "peach"];
const states: OrbState[] = ["default", "working", "success"];
const sizes = [16, 24, 40];

// The prototype's exported SVGs, the reference the Matrix story compares against
const exports = import.meta.glob<string>("../../../assets/orbs/orb-*.svg", {
	eager: true,
	query: "?url",
	import: "default",
});

const meta = {
	title: "Components/Orb",
	component: Orb,
	parameters: { layout: "padded" },
	args: { hue: "sage", state: "default", size: 40, animated: true },
	argTypes: {
		hue: { control: "inline-radio", options: hues },
		state: { control: "inline-radio", options: states },
		size: { control: "inline-radio", options: sizes },
		art: { control: "inline-radio", options: [undefined, ...sizes] },
	},
} satisfies Meta<typeof Orb>;

export default meta;
type Story = StoryObj<typeof meta>;

function nextState(state: OrbState): OrbState {
	return states[(states.indexOf(state) + 1) % states.length] ?? "default";
}

/** Every hue at 40 px plus sage at each size, stepping through the states together. */
function LiveRow({ initial = "default" }: { initial?: OrbState }) {
	const [state, setState] = React.useState<OrbState>(initial);
	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-6">
				{sizes.map((size) => (
					<Orb key={size} hue="sage" state={state} size={size} animated />
				))}
				{hues.slice(1).map((hue) => (
					<Orb key={hue} hue={hue} state={state} size={40} animated />
				))}
			</div>
			<div className="flex items-center gap-3">
				<Button variant="secondary" onClick={() => setState(nextState(state))}>
					Next state
				</Button>
				<span className="text-label text-muted-foreground">{state}</span>
			</div>
		</div>
	);
}

/** One orb from the controls. */
export const Default: Story = {};

/** Idle: the texture drifts and the eyes blink every 4–9 s. Hover lights the rim and the orb hops. */
export const Idle: Story = {
	render: () => <LiveRow />,
};

/** Working: the field turns, the core orbits, the edge wobbles and the band sweeps. */
export const Working: Story = {
	render: () => <LiveRow initial="working" />,
};

/** Success floods the disc from the center, pops once and draws the check. Replay floods it again. */
export const SuccessFlood: Story = {
	render: function Render() {
		const [state, setState] = React.useState<OrbState>("working");
		return (
			<div className="flex items-center gap-6">
				{sizes.map((size) => (
					<Orb key={size} hue="sage" state={state} size={size} animated />
				))}
				<Button
					onClick={() => {
						setState("working");
						requestAnimationFrame(() =>
							requestAnimationFrame(() => setState("success"))
						);
					}}
				>
					Replay
				</Button>
			</div>
		);
	},
};

/** The static orb is the settled frame of each state, with the check already drawn. */
export const StaticCheck: Story = {
	render: () => (
		<div className="flex items-center gap-6">
			{sizes.map((size) => (
				<Orb key={size} hue="sage" state="success" size={size} />
			))}
		</div>
	),
};

/** Every hue at every size, static. */
export const HuesAndSizes: Story = {
	render: () => (
		<div className="flex flex-col gap-3">
			{hues.map((hue) => (
				<div key={hue} className="flex items-center gap-4">
					{sizes.map((size) => (
						<Orb key={size} hue={hue} size={size} />
					))}
					<span className="text-label text-muted-foreground">{hue}</span>
				</div>
			))}
		</div>
	),
};

/** A row marked `data-orb-host` lights the orb when the pointer is anywhere on the row. */
export const Hover: Story = {
	render: () => (
		<button
			type="button"
			data-orb-host
			className="flex h-7.5 w-56 items-center gap-2 rounded-sm px-2 text-left text-body font-medium hover:bg-accent"
		>
			<Orb hue="sage" size={24} animated />
			Hulk
		</button>
	),
};

/** Success back to working: the flood drains on spring.settle and the loops resume. */
export const Reversal: Story = {
	render: () => <LiveRow initial="success" />,
};

/**
 * Loops are compositor-only CSS animations, so hidden tabs and off-screen
 * orbs cost no main-thread time and need no pausing; the page toggle below
 * freezes them the way reduced motion does.
 */
export const PauseResume: Story = {
	render: function Render() {
		const [paused, setPaused] = React.useState(false);
		React.useEffect(() => {
			document.documentElement.toggleAttribute("data-reduced-motion", paused);
			return () =>
				document.documentElement.removeAttribute("data-reduced-motion");
		}, [paused]);
		return (
			<div className="flex flex-col gap-4">
				<LiveRow initial="working" />
				<div>
					<Button variant="secondary" onClick={() => setPaused((p) => !p)}>
						{paused ? "Resume loops" : "Pause loops"}
					</Button>
				</div>
			</div>
		);
	},
};

/**
 * Source-sized Home card: an idle 24 px orb in a `data-orb-host` card.
 * Replays the `orb-idle` trace.
 */
export const HomeCard: Story = {
	parameters: { layout: "fullscreen" },
	render: () => (
		<main className="relative min-h-[900px] w-[1440px] bg-background">
			<article data-orb-host className="absolute top-[230px] left-[393px]">
				<Orb hue="sage" size={24} animated />
			</article>
		</main>
	),
};

function ChatHeader({ initial }: { initial: OrbState }) {
	const [state, setState] = React.useState<OrbState>(initial);
	return (
		<main className="min-h-[900px] w-[1440px] bg-background">
			<header className="flex h-[73px] items-center gap-2.5 pl-[353px]">
				<Orb hue="sage" state={state} size={24} animated />
				<h1 className="text-body font-medium text-foreground">
					Refunds skip the policy check
				</h1>
				<Button size="sm" onClick={() => setState("success")}>
					Merge
				</Button>
				<Button size="sm" variant="ghost" onClick={() => setState(initial)}>
					Reset
				</Button>
			</header>
		</main>
	);
}

/** Source-sized chat header with a working orb. Replays the `orb-working` trace. */
export const HeaderWorking: Story = {
	parameters: { layout: "fullscreen" },
	render: () => <ChatHeader initial="working" />,
};

/**
 * Source-sized chat header: Merge floods the orb to success, pops it and
 * draws the check; Reset returns it. Replays the `orb-success` trace.
 */
export const HeaderMerge: Story = {
	parameters: { layout: "fullscreen" },
	render: () => <ChatHeader initial="default" />,
};

/**
 * Each exported SVG beside the static and the live orb for the same hue,
 * state and size, on white. The orb diff compares the three cell by cell.
 * The exports are the light drawings, so the orbs stay light in dark mode.
 */
export const Matrix: Story = {
	render: () => (
		<div className="flex flex-col gap-2 bg-white p-2">
			{exportedHues.flatMap((hue) =>
				states.flatMap((state) =>
					sizes.map((size) => {
						const key = `${hue}-${state}-${size}`;
						return (
							<div key={key} className="flex items-start gap-2">
								<div data-cell={key} data-kind="svg" className="bg-white p-1">
									<img
										src={exports[`../../../assets/orbs/orb-${key}.svg`]}
										width={size}
										height={size}
										alt=""
										className="max-w-none"
										style={{ width: size, height: size }}
									/>
								</div>
								<div
									data-cell={key}
									data-kind="static"
									className="bg-white p-1"
								>
									<Orb hue={hue} state={state} size={size} tone="light" />
								</div>
								<div data-cell={key} data-kind="live" className="bg-white p-1">
									<Orb
										hue={hue}
										state={state}
										size={size}
										tone="light"
										animated
									/>
								</div>
							</div>
						);
					})
				)
			)}
		</div>
	),
};
