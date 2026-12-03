import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { motion } from "motion/react";
import { expect, waitFor } from "storybook/test";

import { Orb } from "@zenml/hashi/components/Orb";
import {
	reducedMotionAttribute,
	useMotionPreference,
} from "@zenml/hashi/hooks/use-motion-preference";
import { spring } from "@zenml/hashi/lib/motion";
import { Button } from "@zenml/hashi/primitives/button";

import { MotionProvider } from "./MotionProvider";

const meta = {
	title: "Components/MotionProvider",
	component: MotionProvider,
	parameters: { layout: "padded" },
	args: { children: null },
} satisfies Meta<typeof MotionProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sets the page toggle on <html> while mounted, the way a settings switch would. */
function usePageToggle(on: boolean) {
	React.useEffect(() => {
		document.documentElement.toggleAttribute(reducedMotionAttribute, on);
		return () =>
			document.documentElement.removeAttribute(reducedMotionAttribute);
	}, [on]);
}

/** A card that slides 120 px and fades on each press: x jumps under reduced motion, opacity keeps its timing. */
function Slider() {
	const [right, setRight] = React.useState(false);
	const { reduced } = useMotionPreference();
	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center gap-3">
				<Button variant="secondary" onClick={() => setRight((r) => !r)}>
					Move
				</Button>
				<span
					data-testid="preference"
					className="text-label text-muted-foreground"
				>
					{reduced ? "Reduced motion" : "Full motion"}
				</span>
			</div>
			<div className="relative h-10 w-64">
				<motion.div
					data-testid="card"
					className="absolute top-0 left-0 size-10 rounded-sm bg-accent"
					animate={{ x: right ? 120 : 0, opacity: right ? 0.6 : 1 }}
					transition={spring.settle}
				/>
			</div>
		</div>
	);
}

/** Full motion: the card slides on spring.settle and the orb works. */
export const Default: Story = {
	render: () => (
		<MotionProvider>
			<div className="flex items-start gap-8">
				<Slider />
				<Orb hue="sage" state="working" size={40} animated />
			</div>
		</MotionProvider>
	),
};

/** The page toggle on: the card jumps, its fade keeps its timing, and CSS motion stops too: the orb's loops hold and motion-reduce styles apply. */
export const Reduced: Story = {
	render: function Render() {
		usePageToggle(true);
		return (
			<MotionProvider>
				<div className="flex items-start gap-8">
					<Slider />
					<Orb hue="sage" state="working" size={40} animated />
					<span
						data-testid="css-transition"
						className="transition-opacity motion-reduce:transition-none"
					/>
				</div>
			</MotionProvider>
		);
	},
	play: async ({ canvas, canvasElement }) => {
		await waitFor(() =>
			expect(canvas.getByTestId("preference")).toHaveTextContent(
				"Reduced motion"
			)
		);
		const spin = canvasElement.querySelector(".orb-spin");
		await expect(spin).not.toBeNull();
		await expect(getComputedStyle(spin!).animationName).toBe("none");
		await expect(
			getComputedStyle(canvas.getByTestId("css-transition")).transitionProperty
		).toBe("none");
	},
};

/** Flip the toggle mid-flight: the running slide finishes under the old policy and the next one uses the new. */
export const PreferenceChange: Story = {
	render: function Render() {
		const [reduced, setReduced] = React.useState(false);
		usePageToggle(reduced);
		return (
			<MotionProvider>
				<div className="flex flex-col gap-4">
					<Slider />
					<div>
						<Button variant="ghost" onClick={() => setReduced((r) => !r)}>
							Reduced motion {reduced ? "on" : "off"}
						</Button>
					</div>
				</div>
			</MotionProvider>
		);
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: /Reduced motion/ })
		);
		await waitFor(() =>
			expect(canvas.getByTestId("preference")).toHaveTextContent(
				"Reduced motion"
			)
		);
		await userEvent.click(
			canvas.getByRole("button", { name: /Reduced motion/ })
		);
		await waitFor(() =>
			expect(canvas.getByTestId("preference")).toHaveTextContent("Full motion")
		);
	},
};

/**
 * Hide and show the orbs: CSS loops cost nothing while hidden and resume
 * where the clock says, with no jump to a stale frame.
 */
export const Visibility: Story = {
	render: function Render() {
		const [shown, setShown] = React.useState(true);
		return (
			<MotionProvider>
				<div className="flex flex-col gap-4">
					<div className="flex h-10 items-center gap-6">
						{shown &&
							[0, 1, 2].map((index) => (
								<Orb
									key={index}
									hue="sage"
									state="working"
									size={40}
									animated
								/>
							))}
					</div>
					<div>
						<Button variant="secondary" onClick={() => setShown((s) => !s)}>
							{shown ? "Hide" : "Show"}
						</Button>
					</div>
				</div>
			</MotionProvider>
		);
	},
};

/** Press Move twice quickly: the second press retargets the running spring instead of queueing. */
export const Interrupted: Story = {
	render: () => (
		<MotionProvider>
			<Slider />
		</MotionProvider>
	),
};
