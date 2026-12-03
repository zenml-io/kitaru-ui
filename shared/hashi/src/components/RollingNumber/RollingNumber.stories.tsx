import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { MotionArrival } from "@zenml/hashi/components/MotionArrival";
import { Button } from "@zenml/hashi/primitives/button";

import { RollingNumber } from "./RollingNumber";

const meta = {
	title: "Components/RollingNumber",
	component: RollingNumber,
	parameters: { layout: "padded" },
	args: { value: "$992" },
} satisfies Meta<typeof RollingNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Steps through values on each press; Reset returns to the first without a roll. */
function Stepper({
	values,
	label = "Next value",
	className = "text-h20 text-foreground",
}: {
	values: string[];
	label?: string;
	className?: string;
}) {
	const [state, setState] = React.useState({ epoch: 0, index: 0 });
	return (
		<div className="flex flex-col items-start gap-4">
			<div className="flex gap-2">
				<Button
					onClick={() =>
						setState((s) => ({
							epoch: s.epoch,
							index: (s.index + 1) % values.length,
						}))
					}
				>
					{label}
				</Button>
				<Button
					variant="secondary"
					onClick={() => setState((s) => ({ epoch: s.epoch + 1, index: 0 }))}
				>
					Reset
				</Button>
			</div>
			<span className={className}>
				<RollingNumber key={state.epoch} value={values[state.index]} />
			</span>
		</div>
	);
}

/** Change the value control to roll from the current value to the new one. */
export const Default: Story = {
	render: (args) => (
		<span className="text-h20 text-foreground">
			<RollingNumber {...args} />
		</span>
	),
};

/** The number rises, so the changed digits roll up. */
export const Increase: Story = {
	render: () => <Stepper values={["$928", "$992", "$1,040"]} />,
};

/** The number falls, so the changed digits roll down. */
export const Decrease: Story = {
	render: () => <Stepper values={["$992", "$928", "$40"]} />,
};

/** Punctuation and text around the number stay still; only changed characters roll. */
export const Currency: Story = {
	render: () => (
		<Stepper values={["$992 exposed.", "$928 exposed.", "$1,928 exposed."]} />
	),
};

/** A drawer position: only the changed digit moves, in the label style. */
export const Position: Story = {
	render: () => (
		<Stepper
			label="Next step"
			values={["Step 2 of 6", "Step 3 of 6", "Step 4 of 6"]}
			className="text-label text-tertiary-foreground"
		/>
	),
};

/** Values that change faster than the roll restart from the value on screen and land on the last one. */
export const RapidUpdates: Story = {
	render: function Render() {
		const [value, setValue] = React.useState(990);
		const timers = React.useRef<number[]>([]);
		React.useEffect(
			() => () => timers.current.forEach((t) => clearTimeout(t)),
			[]
		);
		return (
			<div className="flex flex-col items-start gap-4">
				<Button
					onClick={() => {
						timers.current.forEach((t) => clearTimeout(t));
						timers.current = [0, 120, 240, 360].map((ms) =>
							window.setTimeout(() => setValue((v) => v + 1), ms)
						);
					}}
				>
					Count four times
				</Button>
				<span className="text-h20 text-foreground">
					<RollingNumber value={`$${value}`} />
				</span>
			</div>
		);
	},
};

/**
 * Under reduced motion (the OS setting, or the browser's emulation) the new
 * value shows at once, with no intermediate digit.
 */
export const Reduced: Story = {
	render: () => <Stepper values={["$992", "$928"]} />,
	play: async ({ canvasElement, userEvent, canvas }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Next value" }));
		const digit = canvasElement.querySelector<HTMLElement>(
			"[data-slot='rolling-number-digit']"
		);
		await expect(digit?.classList).toContain("motion-reduce:transition-none");
		await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
	},
};

/**
 * Source-sized fixture: flagging the exposure as a wrong number rolls
 * $992 → $928 in the chat headline. Replays the `rolling-number` trace.
 */
export const Flag: Story = {
	parameters: { layout: "fullscreen" },
	render: function Render() {
		const [state, setState] = React.useState({ epoch: 0, fixed: false });
		return (
			<main className="flex min-h-[900px] w-[1440px] flex-col gap-6 bg-background pt-[230px] pr-[229px] pl-[526px]">
				<h2 className="text-h20 text-balance text-foreground">
					Refunds skip the policy check.{" "}
					<RollingNumber
						key={state.epoch}
						value={state.fixed ? "$928 exposed." : "$992 exposed."}
					/>
				</h2>
				{state.fixed && (
					<MotionArrival live>
						{/* The arriving block is the message, as in the source chat, not the text inside it */}
						<div>
							<p className="text-body text-foreground">
								You're right. Updated the total to $928 and the PR description.
							</p>
						</div>
					</MotionArrival>
				)}
				<div className="flex gap-2">
					<Button onClick={() => setState((s) => ({ ...s, fixed: true }))}>
						Flag
					</Button>
					<Button
						variant="secondary"
						onClick={() =>
							setState((s) => ({ epoch: s.epoch + 1, fixed: false }))
						}
					>
						Reset
					</Button>
				</div>
			</main>
		);
	},
	play: async ({ canvasElement, userEvent, canvas }) => {
		await userEvent.click(canvas.getByRole("button", { name: "Flag" }));
		const digit = () =>
			canvasElement.querySelector<HTMLElement>(
				"[data-slot='rolling-number-digit']"
			);
		await waitFor(() => expect(digit()).not.toBeNull());
		const style = getComputedStyle(digit()!);
		await expect(style.transitionDuration).toBe("0.35s");
		await expect(style.transitionTimingFunction).toBe(
			"cubic-bezier(0.4, 0, 0.2, 1)"
		);
		// The full value is announced once; the rolling glyphs are hidden
		await expect(canvasElement.querySelector(".sr-only")?.textContent).toBe(
			"$928 exposed."
		);
		await waitFor(() => expect(digit()).toBeNull(), { timeout: 1000 });
		await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
	},
};
