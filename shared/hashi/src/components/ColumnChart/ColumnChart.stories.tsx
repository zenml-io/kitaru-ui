import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ColumnChart } from "./ColumnChart";

const meta = {
	title: "Components/Dock/ColumnChart",
	component: ColumnChart,
	decorators: [
		(Story) => (
			<div className="w-[406px] bg-card">
				<Story />
			</div>
		),
	],
	args: {
		label: "Refund amounts by bucket",
		data: [
			{ label: "<$25", value: 1 },
			{ label: "25–50", value: 2 },
			{ label: "50–100", value: 3 },
			{ label: "100–200", value: 1 },
			{ label: "200–500", value: 1 },
			{ label: "$500+", value: 0 },
		],
	},
} satisfies Meta<typeof ColumnChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A binned output (Paper 07 C2) */
export const Binned: Story = {
	play: async ({ canvas }) => {
		const chart = canvas.getByRole("figure", {
			name: "Refund amounts by bucket",
		});
		await expect(chart).toHaveTextContent("50–100: 3");
	},
};

export const Categorical: Story = {
	args: {
		label: "Refunds without a policy match",
		data: [
			{ label: "Timeout", value: 8 },
			{ label: "No policy", value: 0 },
			{ label: "Other", value: 2 },
		],
	},
};
