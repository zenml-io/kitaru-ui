import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Histogram } from "./Histogram";

const meta = {
	title: "Components/Charts/Histogram",
	component: Histogram,
	decorators: [
		(Story) => (
			<div className="w-140.5 bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Tool calls per session",
		layout: "rows",
		tooltipTitle: "Tool calls per session",
		bins: [
			{ label: "0-10", value: 142, onAsk: fn() },
			{ label: "10-20", value: 58, onAsk: fn() },
			{ label: "20+", value: 14, onAsk: fn() },
		],
	},
} satisfies Meta<typeof Histogram>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Paper S4 "Labelled histogram" */
export const Default: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", {
			name: "Tool calls per session",
		});
		await expect(chart).toHaveTextContent("0-10");
		await expect(chart).toHaveTextContent("142");
	},
};

/** Paper S4 "Column histogram" */
export const Columns: Story = {
	args: {
		layout: "columns",
		label: "Sessions by tool calls",
		tooltipTitle: undefined,
		bins: [
			{ label: "<5", value: 38 },
			{ label: "5-10", value: 104 },
			{ label: "10-15", value: 41 },
			{ label: "15-20", value: 17 },
			{
				label: "20-30",
				value: 10,
				focus: true,
				onAsk: fn(),
				tooltip: [
					{
						label: "Sessions",
						value: "10 of 214",
						color: "var(--chart-focus-kitaru)",
					},
				],
			},
			{ label: "30+", value: 4 },
		],
	},
};

/** Paper S4 "Micro histogram" */
export const Micro: Story = {
	args: {
		layout: "micro",
		bins: [
			{ label: "0-10", value: 142 },
			{ label: "10-20", value: 58 },
			{ label: "20+", value: 14 },
		],
	},
};

/** Paper S5 "Ordered columns by version" */
export const OrderedByVersion: Story = {
	args: {
		layout: "columns",
		palette: "ordered",
		label: "Pass rate by version",
		tooltipTitle: undefined,
		bins: [
			{ label: "v1", value: 58, display: "58%" },
			{ label: "v2", value: 64, display: "64%" },
			{ label: "v3", value: 71, display: "71%" },
			{ label: "v4", value: 79, display: "79%" },
			{
				label: "v5",
				value: 86,
				display: "86%",
				onAsk: fn(),
				tooltip: [
					{
						label: "Pass rate",
						value: "86%",
						color: "var(--chart-seq-kitaru-5)",
					},
					{ label: "vs v4", value: "+7 pts" },
				],
			},
		],
	},
};

export const AtLimit: Story = {
	args: {
		layout: "columns",
		bins: Array.from({ length: 14 }, (_, i) => ({
			label: `b${i + 1}`,
			value: i + 1,
		})),
	},
};

export const Zero: Story = {
	args: {
		bins: [
			{ label: "0-10", value: 0 },
			{ label: "10-20", value: 0 },
		],
	},
};

export const LongLabels: Story = {
	args: {
		layout: "columns",
		bins: [
			{ label: "under 5 calls", value: 38 },
			{ label: "5 to 10 calls", value: 104 },
			{ label: "10 to 15 calls", value: 41 },
		],
	},
};
