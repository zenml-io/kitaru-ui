import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { fn } from "storybook/test";

import { DonutChart } from "./DonutChart";

const meta = {
	title: "Components/Charts/DonutChart",
	component: DonutChart,
	args: {
		label: "How sessions ended",
		parts: [
			{ label: "Resolved", value: 158, tone: "good", onAsk: fn() },
			{ label: "Escalated", value: 41, tone: "warning", onAsk: fn() },
			{ label: "Abandoned", value: 15, tone: "neutral", onAsk: fn() },
		],
	},
	decorators: [
		(Story) => (
			<div className="w-140 bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof DonutChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S3, Donut */
export const Default: Story = {
	play: async ({ canvas }) => {
		await expect(canvas.getByText("214")).toBeInTheDocument();
		await expect(canvas.getByText("Escalated")).toBeInTheDocument();
	},
};

export const Compact: Story = { args: { size: "sm" } };

/** Six parts: the smallest three fold into Other */
export const AtLimit: Story = {
	args: {
		palette: "categories",
		parts: [
			{ label: "Resolved", value: 120 },
			{ label: "Escalated", value: 41 },
			{ label: "Abandoned", value: 15 },
			{ label: "Timed out", value: 9 },
			{ label: "Blocked", value: 5 },
			{ label: "Unknown", value: 1 },
		],
	},
};

export const Zero: Story = {
	args: {
		parts: [
			{ label: "Resolved", value: 0 },
			{ label: "Escalated", value: 0 },
		],
	},
};

export const LongLabels: Story = {
	args: {
		parts: [
			{ label: "Resolved without any human review", value: 158, tone: "good" },
			{
				label: "Escalated to the on-call reviewer",
				value: 41,
				tone: "warning",
			},
		],
	},
};
