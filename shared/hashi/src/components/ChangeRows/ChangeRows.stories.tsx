import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { ChangeRows } from "./ChangeRows";

const meta = {
	title: "Components/Charts/ChangeRows",
	component: ChangeRows,
	decorators: [
		(Story) => (
			<div className="w-140.5 bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Status across imports",
		before: "Oct 12",
		after: "Oct 19",
		max: 14,
		rows: [
			{
				label: "Policy check skipped",
				status: { label: "New", tone: "new" },
				before: 0,
				after: 14,
				display: "14%",
				onAsk: fn(),
			},
			{
				label: "Escalated",
				status: { label: "Recurring", tone: "recurring" },
				before: 8,
				after: 7,
				display: "7%",
			},
			{
				label: "Abandoned",
				status: { label: "Resolved", tone: "resolved" },
				before: 6,
				after: 0,
				display: "0%",
			},
		],
	},
} satisfies Meta<typeof ChangeRows>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S5 "Status across imports" */
export const Default: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", { name: "Status across imports" });
		await expect(chart).toHaveTextContent("Policy check skipped");
		await expect(chart).toHaveTextContent("14%");
	},
};

export const Zero: Story = {
	args: {
		rows: [
			{
				label: "Abandoned",
				before: 0,
				after: 0,
				status: { label: "Resolved", tone: "resolved" },
			},
		],
	},
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				label:
					"Policy check skipped before the refund was approved by the agent",
				status: { label: "Recurring", tone: "recurring" },
				before: 4,
				after: 9,
			},
		],
	},
};
