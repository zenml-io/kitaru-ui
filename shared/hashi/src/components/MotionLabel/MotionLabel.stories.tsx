import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Orb, type OrbState } from "@zenml/hashi/components/Orb";
import { Button } from "@zenml/hashi/primitives/button";
import { cn } from "@zenml/hashi/lib/utils";

import { MotionLabel } from "./MotionLabel";

const pill =
	"bg-muted text-label text-muted-foreground h-5.5 px-2 font-medium transition-colors duration-(--motion-feedback)";

const meta = {
	title: "Components/MotionLabel",
	component: MotionLabel,
	parameters: { layout: "padded" },
	args: { label: "Working", className: pill },
} satisfies Meta<typeof MotionLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the label control: the box resizes and the text swaps. */
export const Default: Story = {};

const statuses = ["Working", "Needs you", "Done"];

/** Working → Needs you → Done, as a chat status advances. */
export const StatusChange: Story = {
	render: function Render() {
		const [index, setIndex] = React.useState(0);
		return (
			<div className="flex items-center gap-3">
				<MotionLabel
					label={statuses[index]}
					className={cn(pill, index === 2 && "text-success-text")}
				/>
				<Button
					variant="secondary"
					onClick={() => setIndex((i) => (i + 1) % statuses.length)}
				>
					Next status
				</Button>
			</div>
		);
	},
};

/** Labels that change faster than the swap: each change retargets, and the last one stays. */
export const RapidRelabel: Story = {
	render: function Render() {
		const [index, setIndex] = React.useState(0);
		const timers = React.useRef<number[]>([]);
		React.useEffect(
			() => () => timers.current.forEach((t) => clearTimeout(t)),
			[]
		);
		return (
			<div className="flex items-center gap-3">
				<MotionLabel label={statuses[index]} className={pill} />
				<Button
					onClick={() => {
						timers.current.forEach((t) => clearTimeout(t));
						timers.current = [1, 2, 0, 1].map((next, i) =>
							window.setTimeout(() => setIndex(next), i * 60)
						);
					}}
				>
					Relabel four times
				</Button>
			</div>
		);
	},
};

/** A long label grows the box without stretching the text. */
export const LongLabel: Story = {
	render: function Render() {
		const [long, setLong] = React.useState(false);
		return (
			<div className="flex items-center gap-3">
				<MotionLabel
					label={long ? "Waiting on the policy service" : "Working"}
					className={pill}
				/>
				<Button variant="secondary" onClick={() => setLong((l) => !l)}>
					Toggle length
				</Button>
			</div>
		);
	},
};

/**
 * Source-sized chat header: → advances the run from working to replayed,
 * the pill relabels and the orb leaves working. Replays the
 * `status-pill-relabel` trace.
 */
export const HeaderRelabel: Story = {
	parameters: { layout: "fullscreen" },
	render: function Render() {
		const [step, setStep] = React.useState(0);
		const state: OrbState = step === 0 ? "working" : "default";
		React.useEffect(() => {
			const onKey = (event: KeyboardEvent) => {
				if (event.key === "ArrowRight") setStep((s) => Math.min(s + 1, 1));
				if (event.key === "ArrowLeft") setStep(0);
			};
			window.addEventListener("keydown", onKey);
			return () => window.removeEventListener("keydown", onKey);
		}, []);
		return (
			<main className="min-h-[900px] w-[1440px] bg-background">
				<header className="flex h-[73px] items-center gap-2.5 pl-[353px]">
					<Orb hue="sage" state={state} size={24} animated />
					<h1 className="text-body font-medium text-foreground">
						Refunds after a failed policy lookup
					</h1>
					<MotionLabel
						label={step === 0 ? "Working" : "Needs you"}
						className={pill}
					/>
				</header>
			</main>
		);
	},
};
