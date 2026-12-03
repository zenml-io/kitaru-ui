import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { fn } from "storybook/test";

import { RateRange } from "./RateRange";

const meta = {
	title: "Components/Charts/RateRange",
	component: RateRange,
	args: {
		label: "Escalation rate",
		rate: 0.14,
		low: 0.1,
		high: 0.2,
		onAsk: fn(),
	},
	decorators: [
		(Story) => (
			<div className="w-140 bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof RateRange>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S1, Rate with range */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(
			canvas.getByRole("button", { name: "14%" })
		).toBeInTheDocument();
	},
};

export const Compact: Story = { args: { size: "sm" } };

export const NoRange: Story = { args: { low: undefined, high: undefined } };

export const Zero: Story = { args: { rate: 0, low: 0, high: 0.05 } };

export const AtEdge: Story = { args: { rate: 1, low: 0.9, high: 1 } };

export const LongLabels: Story = {
	args: {
		label: "Share of sessions that ended in a handoff to a human reviewer",
	},
};
