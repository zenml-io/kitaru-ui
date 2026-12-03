import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { chartToneColor } from "../../lib/chart";
import { ChartLegend } from "./ChartLegend";

const items = [
	{ label: "Resolved", color: chartToneColor("good", "kitaru"), value: "158" },
	{
		label: "Escalated",
		color: chartToneColor("warning", "kitaru"),
		value: "41",
	},
	{
		label: "Abandoned",
		color: chartToneColor("neutral", "kitaru"),
		value: "15",
	},
];

const meta = {
	title: "Components/Charts/ChartLegend",
	component: ChartLegend,
	args: { items },
	decorators: [
		(Story) => (
			<div className="bg-card p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof ChartLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Beside a donut */
export const Column: Story = { args: { orientation: "column" } };

/** Above a multi-series chart, names only */
export const Small: Story = {
	args: {
		size: "sm",
		items: items.map(({ label, color }) => ({ label, color })),
	},
};

/** Values that open the chat */
export const Ask: Story = {
	args: { items: items.map((item) => ({ ...item, onAsk: fn() })) },
};
