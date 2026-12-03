import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";

import { Button } from "@zenml/hashi/primitives/button";

import { AutomationCard } from "./AutomationCard";

const meta = {
	title: "Components/Overview/AutomationCard",
	component: AutomationCard,
	args: {
		name: "Morning check",
		schedule: "Every day · Next 06:00 UTC",
		enabled: true,
		onEnabledChange: fn(),
		switchLabel: "Morning check enabled",
		run: "settled",
		outcome: "Found 8 refunds",
		action: (
			<Button variant="outline" size="sm">
				Run now
			</Button>
		),
		onOpen: fn(),
	},
	decorators: [
		(Story) => (
			<div className="w-[420px]">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof AutomationCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper 02 H1, last run settled */
export const Done: Story = {
	play: async ({ canvas, args, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", { name: "Morning check" })
		);
		await expect(args.onOpen).toHaveBeenCalledOnce();
	},
};

export const Failed: Story = {
	args: {
		name: "Daily cost check",
		schedule: "Every hour at :15 · Next 14:15 UTC",
		switchLabel: "Daily cost check enabled",
		run: "failed",
		outcome: "Could not reach ZenML",
	},
};

export const Working: Story = {
	args: { run: "working", outcome: "Running now", action: undefined },
};

/** Paused: the switch is off and the action resumes it */
export const Paused: Story = {
	args: {
		name: "Weekly cost review",
		schedule: "Mondays at 09:00 UTC",
		switchLabel: "Weekly cost review enabled",
		enabled: false,
		run: "none",
		outcome: "Spend flat week over week",
		action: (
			<Button variant="outline" size="sm">
				Resume
			</Button>
		),
	},
};

/** The switch reports the new state */
export const Toggle: Story = {
	render: function Render(args) {
		const [enabled, setEnabled] = useState(true);
		return (
			<AutomationCard
				{...args}
				enabled={enabled}
				onEnabledChange={(next) => {
					setEnabled(next);
					args.onEnabledChange(next);
				}}
			/>
		);
	},
	play: async ({ canvas, args, userEvent }) => {
		const toggle = canvas.getByRole("switch", {
			name: "Morning check enabled",
		});
		await userEvent.click(toggle);
		await expect(args.onEnabledChange).toHaveBeenCalledWith(false);
		await expect(toggle).not.toBeChecked();
	},
};
