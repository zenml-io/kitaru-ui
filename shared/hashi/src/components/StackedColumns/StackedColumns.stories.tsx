import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { StackedColumns } from "./StackedColumns";

const series = [
	{ label: "Completed", tone: "good" },
	{ label: "Cached", tone: "neutral" },
	{ label: "Failed", tone: "bad" },
] as const;

const meta = {
	title: "Components/Charts/StackedColumns",
	component: StackedColumns,
	decorators: [
		(Story) => (
			<div className="w-140.5 bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Runs by day",
		series: [...series],
		columns: [
			{ label: "Mon", values: [60, 20, 5], onAsk: fn() },
			{ label: "Tue", values: [70, 15, 10] },
			{ label: "Wed", values: [50, 25, 5] },
			{ label: "Thu", values: [75, 20, 15] },
			{ label: "Fri", values: [65, 30, 5] },
			{ label: "Sat", values: [25, 10, 0] },
			{ label: "Sun", values: [15, 5, 5] },
		],
	},
} satisfies Meta<typeof StackedColumns>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S5 "Stacked columns by day" */
export const Default: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", { name: "Runs by day" });
		await expect(chart).toHaveTextContent("Completed");
		await expect(chart).toHaveTextContent("110");
	},
};

export const AtLimit: Story = {
	args: {
		series: [...series, { label: "Skipped", tone: "warning" }],
		columns: [
			{ label: "Mon", values: [60, 20, 5, 3] },
			{ label: "Tue", values: [70, 15, 10, 4] },
		],
	},
};

export const Zero: Story = {
	args: { columns: [{ label: "Mon", values: [0, 0, 0] }] },
};

export const LongLabels: Story = {
	args: {
		series: [
			{ label: "Completed without retries", tone: "good" },
			{ label: "Served from cache", tone: "neutral" },
			{ label: "Failed after retries", tone: "bad" },
		],
	},
};
