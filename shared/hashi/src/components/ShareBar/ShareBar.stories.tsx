import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { fn } from "storybook/test";

import { ShareBar } from "./ShareBar";

const meta = {
	title: "Components/Charts/ShareBar",
	component: ShareBar,
	args: {
		label: "Escalated sessions",
		value: 31,
		total: 214,
		unit: "sessions",
		onAsk: fn(),
	},
	decorators: [
		(Story) => (
			<div className="w-140 bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ShareBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S1, x of y with share bar */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "31" })
		).toBeInTheDocument();
	},
};

export const Compact: Story = { args: { size: "sm" } };

export const Tones: Story = { args: { tone: "good" } };

export const Zero: Story = { args: { value: 0 } };

export const Full: Story = { args: { value: 214 } };

export const LongLabels: Story = {
	args: {
		label: "Sessions that ended in a handoff to a human reviewer",
		unit: "sessions in the last thirty days",
	},
};
