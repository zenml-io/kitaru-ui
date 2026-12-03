import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { RankedBars } from "./RankedBars";

const meta = {
	title: "Components/Charts/RankedBars",
	component: RankedBars,
	decorators: [
		(Story) => (
			<div className="w-[562px] bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Failures by cause",
		palette: "failures",
		rows: [
			{
				label: "Policy check skipped",
				value: 24,
				onAsk: fn(),
				tooltip: [{ label: "Sessions", value: "24 of 52" }],
			},
			{
				label: "Wrong order looked up",
				value: 14,
				onAsk: fn(),
				tooltip: [
					{
						label: "Sessions",
						value: "14 of 52",
						color: "var(--chart-fail-2)",
					},
					{ label: "Share", value: "27%" },
				],
			},
			{ label: "Tool error", value: 9, onAsk: fn() },
			{ label: "Other", value: 5, onAsk: fn() },
		],
	},
} satisfies Meta<typeof RankedBars>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Label and value over a full-width bar, largest darkest */
export const Default: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", { name: "Failures by cause" });
		await expect(chart).toHaveTextContent("Policy check skipped");
		await expect(chart).toHaveTextContent("24");
		await expect(chart).toHaveTextContent("Other");
	},
};

/** A focus inside its total, on the same scale */
export const FocusWithinTotal: Story = {
	args: {
		label: "Tool calls per session",
		palette: "focus",
		layout: "inline",
		sort: false,
		rows: [
			{ label: "0-10", value: 6, total: 24, tone: "focus" },
			{
				label: "10-20",
				value: 12,
				total: 58,
				tone: "focus",
				tooltip: [
					{ label: "Focus", value: 12, color: "var(--chart-focus-kitaru)" },
					{ label: "All sessions", value: 58, color: "var(--chart-context)" },
				],
			},
			{ label: "20+", value: 6, total: 28, tone: "focus" },
		],
	},
};

/** A baseline drawn as a tick across every row */
export const Baseline: Story = {
	args: {
		label: "Policy check skipped",
		layout: "inline",
		sort: false,
		max: 1,
		baseline: 0.14,
		rows: [
			{ label: "Order edited", value: 0.66, display: "66%", tone: "focus" },
			{ label: "No order edit", value: 0, display: "0%" },
			{ label: "All sessions", value: 0.14, display: "14%" },
		],
	},
};

/** Paths as labels, the value at the end of the bar */
export const Paths: Story = {
	args: {
		label: "Tool sequences",
		layout: "stacked",
		track: false,
		sort: false,
		rows: [
			{
				label: "edit_order to issue_refund",
				path: ["edit_order", "issue_refund"],
				value: 31,
				tone: "focus",
			},
			{
				label: "edit_order to check_refund_policy to issue_refund",
				path: ["edit_order", "check_refund_policy", "issue_refund"],
				value: 16,
			},
		],
	},
};

/** Two periods, earlier in context, current in focus */
export const TwoPeriods: Story = {
	args: {
		label: "Failed sessions",
		heading: "Failed sessions",
		layout: "inline",
		track: false,
		sort: false,
		max: 0.12,
		rows: [
			{ label: "Last week", value: 0.04, display: "4%", tone: "context" },
			{ label: "This week", value: 0.11, display: "11%", tone: "focus" },
		],
	},
};

/** Past 8 rows the smallest fold into one "Other", last */
export const AtLimit: Story = {
	args: {
		label: "Failures by cause",
		rows: Array.from({ length: 11 }, (_, index) => ({
			label: `Cause ${index + 1}`,
			value: 30 - index * 2,
		})),
	},
	play: async ({ canvas }) => {
		const items = canvas.getAllByRole("listitem");
		await expect(items).toHaveLength(8);
		await expect(items[7]).toHaveTextContent("Other");
	},
};

/** Zero values keep an empty track */
export const Zero: Story = {
	args: {
		rows: [
			{ label: "Policy check skipped", value: 0 },
			{ label: "Tool error", value: 0 },
		],
	},
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				label:
					"Wrong order looked up after the customer changed the shipping address twice",
				value: 14,
			},
			{ label: "Tool error", value: 9 },
		],
	},
};
