import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";

import { formatChartPercent } from "../../lib/chart";
import { Slopegraph } from "./Slopegraph";

const meta = {
	title: "Components/Charts/Slopegraph",
	component: Slopegraph,
	decorators: [
		(Story) => (
			<div className="w-[562px] bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "How sessions ended",
		before: "Oct 12",
		after: "Oct 19",
		format: formatChartPercent,
		rows: [
			{ label: "Policy check skipped", before: 0, after: 0.14, focus: true },
			{ label: "Escalated", before: 0.08, after: 0.07 },
			{ label: "Abandoned", before: 0.06, after: 0 },
		],
	},
} satisfies Meta<typeof Slopegraph>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Slopegraph */
export const Default: Story = {
	play: async ({ canvasElement }) => {
		const chart = within(canvasElement).getByRole("figure", {
			name: "How sessions ended",
		});
		await expect(chart).toHaveTextContent("14%Policy check skipped");
		await expect(
			within(chart).getByLabelText(
				"Policy check skipped: Oct 12 0%, Oct 19 14%"
			)
		).toBeInTheDocument();
	},
};

export const Asked: Story = {
	args: {
		rows: [
			{
				label: "Policy check skipped",
				before: 0,
				after: 0.14,
				focus: true,
				onAsk: fn(),
			},
			{ label: "Escalated", before: 0.08, after: 0.07 },
			{ label: "Abandoned", before: 0.06, after: 0 },
		],
	},
};

/** Ten rows: the eight that moved most are kept */
export const AtLimit: Story = {
	args: {
		rows: Array.from({ length: 10 }, (_, index) => ({
			label: `Outcome ${index + 1}`,
			before: 0.1,
			after: 0.1 + (index - 4) * 0.01,
			focus: index === 9,
		})),
	},
};

export const Zero: Story = {
	args: {
		rows: [
			{ label: "Escalated", before: 0, after: 0 },
			{ label: "Abandoned", before: 0, after: 0 },
		],
	},
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				label:
					"Policy check skipped before the refund was issued to the customer",
				before: 0,
				after: 0.14,
				focus: true,
			},
			{ label: "Escalated", before: 0.08, after: 0.07 },
			{ label: "Abandoned", before: 0.06, after: 0 },
		],
	},
};
