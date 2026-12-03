import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { fn } from "storybook/test";
import { Ban, Upload, X } from "lucide-react";

import { CountChips } from "./CountChips";

const meta = {
	title: "Components/Charts/CountChips",
	component: CountChips,
	args: {
		label: "Sessions by outcome",
		items: [
			{ label: "skipped", value: 33, icon: Ban, onAsk: fn() },
			{ label: "failed", value: 3, icon: X },
			{ label: "uploaded", value: 250, icon: Upload },
		],
	},
	decorators: [
		(Story) => (
			<div className="w-140 bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof CountChips>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S1, Counts with icons */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("33")).toBeInTheDocument();
		await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
	},
};

export const Zero: Story = {
	args: {
		items: [
			{ label: "skipped", value: 0, icon: Ban },
			{ label: "failed", value: 0, icon: X },
		],
	},
};

export const AtLimit: Story = {
	args: {
		items: Array.from({ length: 8 }, (_, index) => ({
			label: `kind ${index + 1}`,
			value: (index + 1) * 12,
			icon: [Ban, X, Upload][index % 3],
		})),
	},
};

export const LongLabels: Story = {
	args: {
		items: [
			{
				label: "skipped by the policy check before review",
				value: 1234,
				icon: Ban,
			},
			{ label: "failed", value: 3, icon: X },
		],
	},
};
