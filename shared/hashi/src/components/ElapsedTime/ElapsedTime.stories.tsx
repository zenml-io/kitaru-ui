import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { ElapsedTime } from "./ElapsedTime";

const meta = {
	title: "Components/ElapsedTime",
	component: ElapsedTime,
	parameters: { layout: "padded" },
	args: { start: Date.now() - 65_000 },
	argTypes: {
		start: { control: "date" },
		end: { control: "date" },
		now: { control: false },
	},
	decorators: [
		(Story) => (
			<span className="text-body text-muted-foreground">
				<Story />
			</span>
		),
	],
} satisfies Meta<typeof ElapsedTime>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Counts from a start 65 s ago on the real clock. */
export const Default: Story = {};

/** A step that is still running, as on a DAG node. */
export const Running: Story = {
	render: function Render() {
		const [start] = React.useState(() => Date.now() - 12_000);
		return (
			<span className="flex items-center gap-2">
				<span className="size-2 rounded-full bg-primary" />
				lookup_policy · <ElapsedTime start={start} />
			</span>
		);
	},
};

/** A finished step holds its final time. */
export const Stopped: Story = {
	args: { start: "2026-10-14T12:00:00Z", end: "2026-10-14T12:01:42Z" },
};

function ReplayClock() {
	const [clock] = React.useState(() => {
		const startedAt = Date.now();
		return () => 58_000 + (Date.now() - startedAt);
	});
	return <ElapsedTime start={0} now={clock} />;
}

/**
 * A replay clock that starts at 58 s and moves a second per tick, so the roll
 * from seconds to minutes shows without waiting a real minute. Replay starts
 * it again.
 */
export const Rollover: Story = {
	render: function Render() {
		const [run, setRun] = React.useState(0);
		return (
			<span className="flex items-center gap-3">
				<Button size="sm" onClick={() => setRun((r) => r + 1)}>
					Replay
				</Button>
				<ReplayClock key={run} />
			</span>
		);
	},
	play: async ({ canvasElement }) => {
		const value = () =>
			canvasElement.querySelector("[data-slot='elapsed-time']")?.textContent;
		await expect(value()).toBe("58s");
		await waitFor(() => expect(value()).toBe("1min"), { timeout: 3500 });
	},
};

/** Pausing stops the count at its value; resuming continues from the wall clock. */
export const Resume: Story = {
	render: function Render() {
		const [start] = React.useState(() => Date.now() - 58_000);
		const [pausedAt, setPausedAt] = React.useState<number | undefined>();
		return (
			<span className="flex items-center gap-3">
				<Button
					size="sm"
					variant="secondary"
					onClick={() => setPausedAt((p) => (p ? undefined : Date.now()))}
				>
					{pausedAt ? "Resume" : "Pause"}
				</Button>
				<ElapsedTime start={start} end={pausedAt} />
			</span>
		);
	},
};
