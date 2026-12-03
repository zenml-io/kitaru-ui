import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { DotPlot } from "./DotPlot";

const pct = (value: number) => `${Math.round(value * 100)}%`;

const meta = {
	title: "Components/Charts/DotPlot",
	component: DotPlot,
	decorators: [
		(Story) => (
			<div className="w-[562px] bg-card p-6">
				<Story />
			</div>
		),
	],
	args: {
		label: "Outcome by order edit",
		groups: [{ label: "Order edited" }, { label: "No order edit" }],
		format: pct,
		min: 0,
		max: 1,
		rows: [
			{ label: "Failed", values: [0.64, 0.13], onAsk: fn() },
			{ label: "Escalated", values: [0.3, 0.24] },
			{ label: "Abandoned", values: [0.09, 0.05] },
		],
	},
} satisfies Meta<typeof DotPlot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", { name: "Outcome by order edit" });
		await expect(chart).toHaveTextContent("Order edited");
		await expect(chart).toHaveTextContent("64%");
	},
};

/** Label and value over the track, before in context and after in focus */
export const Dumbbell: Story = {
	args: {
		label: "Before and after the fix",
		variant: "dumbbell",
		groups: [{ label: "Oct 13-19" }, { label: "Oct 23-29" }],
		format: (value) => `${Math.round(value * 1000) / 10}%`,
		rows: [
			{ label: "Policy check skipped", values: [0.14, 0.005] },
			{ label: "Failed", values: [0.11, 0.0] },
		],
	},
};

/** Past 8 rows it keeps the ones that moved most */
export const AtLimit: Story = {
	args: {
		rows: Array.from({ length: 10 }, (_, index) => ({
			label: `Row ${index + 1}`,
			values: [0.1 + index * 0.05, 0.1] as [number, number],
		})),
	},
	play: async ({ canvas }) => {
		await expect(canvas.getAllByRole("listitem")).toHaveLength(8);
	},
};

export const LongLabels: Story = {
	args: {
		rows: [
			{
				label: "Failed after the customer changed the shipping address twice",
				values: [0.64, 0.13],
			},
		],
	},
};
